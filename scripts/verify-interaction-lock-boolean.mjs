/** R251: prove the only GameClient change is explicit boolean normalization.
 * TypeScript AST and exhaustive truth table preserve operand text/order and
 * branch evaluation; no disabling or suppression of compiler rules. */
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import ts from "typescript";
const path="app/GameClient.tsx",parent="ede7b980448eb5cace6943ffd9c05a34043f6be1";
const previous=execFileSync("git",["show",parent+":"+path],{encoding:"utf8"});
const old=ts.createSourceFile(path,previous,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const cfg=ts.readConfigFile("tsconfig.json",ts.sys.readFile),parsed=ts.parseJsonConfigFileContent(cfg.config,ts.sys,".");
const program=ts.createProgram([path],parsed.options),checker=program.getTypeChecker(),current=program.getSourceFile(path);
assert.ok(current);
function declaration(sf){
 const found=[];
 function walk(n){if(ts.isVariableDeclaration(n)&&ts.isIdentifier(n.name)&&n.name.text==="interactionLocked"&&n.initializer)found.push(n);ts.forEachChild(n,walk);}
 walk(sf);assert.equal(found.length,1);return found[0];
}
const a=declaration(old),b=declaration(current),after=b.initializer;
assert.ok(ts.isPrefixUnaryExpression(after)&&after.operator===ts.SyntaxKind.ExclamationToken);
assert.ok(ts.isPrefixUnaryExpression(after.operand)&&after.operand.operator===ts.SyntaxKind.ExclamationToken);
assert.ok(ts.isParenthesizedExpression(after.operand.operand));
const inside=after.operand.operand.expression;
assert.equal(inside.getText(current),a.initializer.getText(old));
assert.equal(current.text,previous.slice(0,a.getStart(old))+b.getText(current)+previous.slice(a.end));
assert.ok(b.parent.flags&ts.NodeFlags.Const);
const flatten=n=>ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.BarBarToken?[...flatten(n.left),...flatten(n.right)]:[n];
const oldLeaves=flatten(a.initializer),newLeaves=flatten(inside);
assert.equal(oldLeaves.length,9);assert.deepEqual(newLeaves.map(n=>n.getText(current)),oldLeaves.map(n=>n.getText(old)));
assert.equal(checker.typeToString(checker.getTypeAtLocation(b.name)),"boolean");
for(const n of newLeaves)assert.equal(checker.typeToString(checker.getTypeAtLocation(n)),"boolean",n.getText(current));
const symbol=checker.getSymbolAtLocation(b.name);let references=0;
function inspect(n){
 if(ts.isIdentifier(n)&&n.text==="interactionLocked"&&checker.getSymbolAtLocation(n)===symbol){
  references++;const p=n.parent;
  assert.ok(!(ts.isBinaryExpression(p)&&p.left===n&&p.operatorToken.kind>=ts.SyntaxKind.FirstAssignment&&p.operatorToken.kind<=ts.SyntaxKind.LastAssignment));
  assert.ok(!((ts.isPrefixUnaryExpression(p)||ts.isPostfixUnaryExpression(p))&&(p.operator===ts.SyntaxKind.PlusPlusToken||p.operator===ts.SyntaxKind.MinusMinusToken)));
 }
 ts.forEachChild(n,inspect);
}
inspect(current);assert.equal(references,65);
function evaluate(n,leaves,values,visits){
 if(ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.BarBarToken)return evaluate(n.left,leaves,values,visits)||evaluate(n.right,leaves,values,visits);
 if(ts.isPrefixUnaryExpression(n)&&n.operator===ts.SyntaxKind.ExclamationToken)return !evaluate(n.operand,leaves,values,visits);
 if(ts.isParenthesizedExpression(n))return evaluate(n.expression,leaves,values,visits);
 const index=leaves.indexOf(n);assert.ok(index>=0);visits.push(index);return values[index];
}
for(let mask=0;mask<512;mask++){
 const bits=Array.from({length:9},(_,i)=>Boolean(mask&(1<<i))),oldVisits=[],newVisits=[];
 const x=evaluate(a.initializer,oldLeaves,bits,oldVisits),y=evaluate(after,newLeaves,bits,newVisits);
 assert.equal(x,y);assert.deepEqual(oldVisits,newVisits);
}
console.log("R251_BOOLEAN_AST_TRUTH_TABLE_OK",JSON.stringify({operands:9,combinations:512,references,assignments:0,exactInner: true,entireGameClientOtherBytesEqual:true}));
