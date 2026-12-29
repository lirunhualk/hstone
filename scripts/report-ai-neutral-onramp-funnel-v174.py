"""Descriptive R198 decomposition, not a new candidate threshold or policy test."""
import gzip,json,sys
from collections import Counter,defaultdict

SUPPORT={"frostlamp-snow-courier","frostlamp-lodge-warden","frostlamp-pass-quartermaster","frostlamp-hearth-accountant"}
CORE={"frostlamp-lantern-guide-v174","frostlamp-night-navigator-v174"}

def qualify(o):
    return (o['canBuy'] and o['affordable'] and o['currency']=='gold' and o['cost'] is not None and o['cost']>0 and o['safe'] is True and o['rawDamage']==0 and not o['protected'] and not o['golden'] and o['copies']==0 and not o['magnetic'])

def main():
    with gzip.open(sys.argv[1], 'rt') as f: games=[json.loads(l) for l in f]
    with open(sys.argv[2]) as f: report=json.load(f)['summary']
    stages=defaultdict(dict); seed_profiles=defaultdict(set); by_round=defaultdict(Counter)
    def stage(name,g,r,o):
        key=(g['seed'],r['seat'],r['round'],o['id'],o['definitionId'])
        stages[name][key]=(g['seed'],r['profile'])
        seed_profiles[name].add((g['seed'],r['profile']))
    first_three=Counter(); transition=Counter(); cohort=Counter(); core_entry=Counter(); core_sources=Counter(); core_source_examples=[]
    for g in games:
        seat_rows=defaultdict(dict)
        for r in g['rows']:
            seat_rows[r['seat']][r['round']]=r
            prior_ids={c['id'] for c in r['before']['board'] if c['definitionId'] in CORE}
            prior_hand={c['id'] for c in r['before']['held'] if c['definitionId'] in CORE}
            for c in r['afterEndTurn']['board']:
                if c['definitionId'] not in CORE or c['id'] in prior_ids:continue
                if c['id'] in prior_hand:source='heldAtRecruitStart'
                elif any(p['kind']=='minion' and p['instanceId']==c['id'] and p['definitionId']==c['definitionId'] for p in r['purchases']):source='nativePurchaseOfSamePhysicalCard'
                else:source='otherOrUnattributedPhysicalAcquisition'
                core_sources[source]+=1
                core_source_examples.append({'seed':g['seed'],'seat':r['seat'],'round':r['round'],'id':c['id'],'definitionId':c['definitionId'],'source':source,'priorOtherNeutrals':sum(x['neutral'] and x['definitionId'] not in CORE for x in r['before']['board']),'endNeutrals':sum(x['neutral'] for x in r['afterEndTurn']['board'])})
            for w in r['windows']:
                b=w['before']; count=sum(c['neutral'] for c in b['board']); has_core=any(c['definitionId'] in CORE for c in b['board']+b['held'])
                rival=next((o for o in w['offers'] if o['id']==w['bestMinionId']),None)
                for o in w['offers']:
                    if o['definitionId'] not in SUPPORT: continue
                    stage('visibleCustom',g,r,o)
                    if not qualify(o) or not o['neutral'] or o['onRamp']['tier']>4:continue
                    stage('safeAffordableNoCopies',g,r,o)
                    if count<2 or b['hp']<22 or has_core:continue
                    stage('twoNeutralsHealthyNoCore',g,r,o)
                    if not rival or not qualify(rival) or rival['neutral'] or rival['onRamp']['recurring'] or rival['cost']!=o['cost'] or w['nativePrefersSpell'] or w['plannedActivationId'] is not None or w['minionCompletesTriple']:continue
                    stage('sameCostNonrecurringTypedRivalNoSpellActivationTriple',g,r,o)
                    if o['rankScore'] is None or rival['rankScore'] is None or not 0<=rival['rankScore']-o['rankScore']<2 or o['onRamp']['acquiredStats']<rival['onRamp']['acquiredStats']:continue
                    stage('closeNativeRankAndAcquiredStats',g,r,o)
                    if len(b['board'])==7:
                        a=o['replacement']; q=rival['replacement']
                        if not a or not q or not a['certified'] or not q['certified'] or a['soldId']!=q['soldId'] or a['statsDelta']<0 or a['growthLoss']>0 or not any(c['id']==a['soldId'] and not c['neutral'] for c in b['board']):continue
                    stage('openOrSameSafeNonneutralSale',g,r,o)
                    purchased=r['purchases'][w['purchasesBefore']] if len(r['purchases'])>w['purchasesBefore'] else None
                    if not purchased or purchased['kind']!='minion' or purchased['instanceId']!=rival['id'] or purchased['definitionId']!=rival['definitionId']:continue
                    stage('actualRivalNextPurchase',g,r,o)
                    if any(p['kind']=='minion' and p['instanceId']==o['id'] and p['definitionId']==o['definitionId'] for p in r['purchases']):continue
                    stage('actualRivalNoCandidatePurchase',g,r,o)
        for seat,rows in seat_rows.items():
            neutral=lambda r:sum(c['neutral'] for c in r['afterEndTurn']['board'])
            core=lambda r:any(c['definitionId'] in CORE for c in r['afterEndTurn']['board'])
            first=next((k for k,r in sorted(rows.items()) if neutral(r)>=3 and not core(r)),None)
            if first is not None:
                first_three[str(first)]+=1;cohort['firstThreeCoreless']+=1
                if 10 in rows:
                    cohort['observedR10']+=1
                    if neutral(rows[10])>=3:cohort['stillThreeR10']+=1
                    if core(rows[10]):cohort['coreR10']+=1
                else:cohort['notObservedR10']+=1
                if any(core(r) for k,r in rows.items() if k>first):cohort['laterCoreThroughR10']+=1
                if any(core(r) and neutral(r)>=4 for k,r in rows.items() if k>first):cohort['laterViableCoreThroughR10']+=1
            for k,r in rows.items():
                if k+1 not in rows:continue
                following=rows[k+1]; a=neutral(r); b=neutral(following)
                transition[(str(k), 'gained' if b>a else 'lost' if b<a else 'unchanged')]+=1
                by_round[k]['pairs']+=1
                if a>=3 and not core(r):
                    by_round[k]['threeCoreless']+=1
                    if b>=3:by_round[k]['nextAtLeastThree']+=1
                    if core(following):by_round[k]['nextCore']+=1
                if core(following) and not core(r):
                    core_entry[(str(k+1), 'priorThree' if a>=3 else 'priorFewerThanThree')]+=1
    names=['visibleCustom','safeAffordableNoCopies','twoNeutralsHealthyNoCore','sameCostNonrecurringTypedRivalNoSpellActivationTriple','closeNativeRankAndAcquiredStats','openOrSameSafeNonneutralSale','actualRivalNextPurchase','actualRivalNoCandidatePurchase']
    stages_out={n:{'episodes':len(stages[n]),'games':len({x[0] for x in seed_profiles[n]}),'profiles':len({x[1] for x in seed_profiles[n]})} for n in names}
    assert stages_out[names[-1]]['episodes']==report['screen']['count']
    assert stages_out[names[-1]]['games']==report['screen']['games']
    assert stages_out[names[0]]['episodes']==report['customSupport']['offers']
    output={'kind':'descriptive decomposition, no policy or candidate promotion','stages':stages_out,'firstThreeCorelessByRound':dict(sorted(first_three.items())),'firstThreeCorelessCohort':dict(cohort),'adjacentObservedRecruitRounds':{str(k):dict(v) for k,v in sorted(by_round.items())},'neutralCountChange':{f'{k}/{kind}':v for (k,kind),v in sorted(transition.items())},'newCoreAtFollowingRecruit':{f'{k}/{kind}':v for (k,kind),v in sorted(core_entry.items())},'corePhysicalEntriesToBoard':dict(core_sources),'corePhysicalEntriesExamples':core_source_examples,'promotion':False}
    print(json.dumps(output,indent=2))

if __name__=='__main__':main()
