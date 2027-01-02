"""Verify the actual Pages TAR against the old production archive recipe."""
import hashlib
import os
from pathlib import Path, PurePosixPath
import subprocess
import tarfile
import tempfile

base = os.environ["PAGES_BASE_PATH"]
out = Path("out")
actual = Path(os.environ["RUNNER_TEMP"]) / "artifact.tar"
assert actual.is_file() and actual.stat().st_size > 0
assert out.is_dir() and (out / "index.html").is_file()
assert (out / ".nojekyll").is_file()
assert not (out / "card-art").exists()
index = (out / "index.html").read_bytes()
assert base.startswith("/") and not base.endswith("/")
assert (base + "/_next/").encode() in index, "export lost configured Pages base path"


def members(path):
    result = {}
    with tarfile.open(path, "r:") as archive:
        for entry in archive:
            assert not entry.name.startswith("/")
            key = str(PurePosixPath(entry.name))
            assert ".." not in PurePosixPath(key).parts
            assert key not in result
            assert all(not part.startswith(".") for part in PurePosixPath(key).parts)
            assert entry.isfile() or entry.isdir(), entry.name
            body = archive.extractfile(entry)
            digest = hashlib.sha256(body.read()).hexdigest() if body else None
            result[key] = (entry.type, entry.mode, entry.size, digest)
    return result


with tempfile.TemporaryDirectory() as directory:
    prior = Path(directory) / "prior-contract.tar"
    subprocess.run(
        ["tar", "--dereference", "--hard-dereference", "--directory", str(out),
         "-cf", str(prior), "--exclude=.git", "--exclude=.github", "--exclude=.[^/]*", "."],
        check=True,
    )
    expected = members(prior)
    got = members(actual)
    assert expected == got, "actual Pages artifact content or metadata changed vs old recipe"
    assert got["index.html"][3] == hashlib.sha256(index).hexdigest()
    assert ".nojekyll" not in got, "old workflow did not include hidden files"
    print(f"R298_PAGES_ARCHIVE_OK base={base} entries={len(got)} files={sum(x[0] == tarfile.REGTYPE for x in got.values())} index_sha256={got['index.html'][3]} tar_sha256={hashlib.sha256(actual.read_bytes()).hexdigest()}")
