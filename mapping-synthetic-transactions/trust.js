// ===== When trust breaks, and who repairs it: what the city and the data explorer both say about these records =====
// The records come from the simulator's trust stage (sim/medianville_sim/trust.py) and carry the lens tag "trust". A day built
// without it has none, and nothing here shows. One file, so the city's record panel and the explorer's Trust filter agree
// (reference/medianville-trust-design.md; Jason picked the ledger and the filter, Dec 24, 2026).
//
// Every function takes a record as the run writes it: job_category, record_type, outcome, friction_tags, lens_tags,
// related_record_id, narrative, amount_gross (what was lost or missing) and amount_paid_by_third_party (what came back).
(function () {
  const kind = (r) => String(r.job_category || '').split('.').pop();
  const has = (s, t) => (';' + (s || '') + ';').includes(';' + t + ';');
  const is = (r) => has(r.lens_tags, 'trust');

  const PARTS = ['Broke', 'Held', 'Repair'];
  const PART_SUB = ['Theft, card fraud, scams, stolen SNAP benefits, short pay', 'A scam spotted, a bank alert, a neighbor taking in a package', 'Someone tried to put it right, whether or not it worked'];
  const THEFT = new Set(['theft_from_home', 'break_in', 'car_stolen']);
  const BROKE = new Set([...THEFT, 'scam_loss', 'pay_came_up_short', 'snap_benefits_stolen']);
  const HELD = new Set(['scam_attempt_handled', 'scam_interrupted', 'fraud_alert']);
  const ANSWER = new Set(['dispute_answered', 'scam_claim_answered', 'car_theft_claim_paid']); // gross is an earlier loss; the third-party amount came back today
  const fraud = (r) => has(r.friction_tags, 'scam_attempt');

  // 0 Broke, 1 Held, 2 Repair, or -1 for a record that isn't about trust. A fraud dispute is Broke: it is the only record of the
  // charge. A dispute over a double charge or a dead subscription is a try at repair.
  function part(r) {
    if (!is(r)) return -1;
    const k = kind(r);
    if (BROKE.has(k) || (k === 'card_charge_dispute' && fraud(r))) return 0;
    if (HELD.has(k) || (k === 'neighbor_help' && !r.related_record_id)) return 1;
    return 2;
  }

  const drained = (r) => { const m = /month[’']s \$([\d,]+(?:\.\d+)?)/.exec(r.narrative || ''); return m ? +m[1].replace(/,/g, '') : null; };
  const NO_LOSS = new Set(['scam_attempt_handled', 'scam_interrupted', 'fraud_alert', 'replacement_card_set_up', 'police_report', 'police_report_followup', 'back_pay', 'neighbor_help', 'p2p_transfer']);
  // to the cent: the city keeps a record's gross as a 32-bit float (63.09 reads back as 63.0900001…), so a full repayment would look a hair short
  const cents = (v) => Math.round((v || 0) * 100) / 100;
  // dollars lost, or null when the record isn't about an amount
  function lost(r) {
    const k = kind(r);
    if (NO_LOSS.has(k)) return null;
    if (k === 'snap_benefits_stolen') return drained(r);
    return cents(r.amount_gross) || (k === 'break_in' ? 0 : null);
  }
  // dollars that came back, or null when nothing has yet or the record can't say
  function back(r) {
    const k = kind(r);
    if (ANSWER.has(k)) return cents(r.amount_paid_by_third_party);
    return k === 'back_pay' ? cents(r.amount_gross) : null;
  }
  // money that changed hands on this record: a stolen bike's value and an earlier loss did not move today
  function moved(r) {
    const k = kind(r);
    if (ANSWER.has(k)) return r.amount_paid_by_third_party || 0;
    return THEFT.has(k) || ['pay_came_up_short', 'fraud_alert', 'scam_interrupted', 'scam_reported_to_bank', 'car_theft_claim', 'snap_theft_call'].includes(k) ? 0
      : r.outcome === 'partial' || r.outcome === 'excused' ? (r.amount_paid_by_user || 0) + (r.amount_paid_by_third_party || 0) : r.amount_gross || 0;
  }

  // how it ended, as [words, tone]: tone is bad, ok or '' (still open, or neither)
  function ended(r) {
    const k = kind(r);
    if (THEFT.has(k)) return /Not reported to police/.test(r.narrative || '') ? ['Not reported', 'bad'] : ['Reported', 'bad'];
    if (k === 'dispute_answered' || k === 'scam_claim_answered') return r.outcome === 'completed' ? ['Repaired', 'ok'] : r.outcome === 'partial' ? ['Partly repaired', ''] : ['Not repaired', 'bad'];
    if (k === 'police_report_followup') return r.outcome === 'completed' ? ['Solved', 'ok'] : ['Nothing new', ''];
    return { scam_loss: ['Money sent', 'bad'], pay_came_up_short: ['Not repaired', 'bad'], snap_benefits_stolen: ['Won’t be replaced', 'bad'], snap_theft_call: ['Won’t be replaced', 'bad'],
      card_charge_dispute: ['Waiting for an answer', ''], scam_reported_to_bank: ['Waiting for an answer', ''], car_theft_claim: ['Waiting for an answer', ''], police_report: ['Report taken', ''],
      car_theft_claim_paid: ['Paid, less the deductible', 'ok'], back_pay: ['Paid', 'ok'], replacement_card_set_up: ['New card in use', 'ok'],
      scam_attempt_handled: ['Nothing lost', 'ok'], scam_interrupted: ['Nothing sent', 'ok'], fraud_alert: ['Caught', 'ok'], neighbor_help: ['Helped', 'ok'], p2p_transfer: ['Helped', 'ok'] }[k] || ['', ''];
  }

  const usd = (v) => '$' + v.toLocaleString('en-US', v % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 });
  // the panel's headline: what the person found, not a label for it
  function headline(r) {
    const k = kind(r), g = cents(r.amount_gross), b = back(r);
    if (k === 'theft_from_home') { const m = /\. ([^.]*? gone), worth/.exec(r.narrative || ''); return m ? m[1] : 'Something was gone'; }
    if (ANSWER.has(k)) return b >= g ? `All ${usd(g)} came back` : b ? `${usd(b)} of ${usd(g)} came back` : `None of ${usd(g)} came back`;
    return { break_in: 'Someone had been inside', car_stolen: 'The car was gone', scam_loss: `${usd(g)} went to a scam`, pay_came_up_short: 'Pay came up short', snap_benefits_stolen: 'The benefits were gone',
      card_charge_dispute: fraud(r) ? `A ${usd(g)} charge that wasn’t theirs` : `Disputed a ${usd(g)} charge`, scam_reported_to_bank: 'Reported a scam payment', scam_attempt_handled: 'A scam was spotted', scam_interrupted: `${usd(g)} was never sent`, fraud_alert: `Asked about a ${usd(g)} charge`,
      police_report: 'Reported to police', police_report_followup: 'Asked about a police report', car_theft_claim: 'Filed a claim for the car', back_pay: `${usd(g)} in back pay`, snap_theft_call: 'Called about stolen benefits' }[k] || '';
  }
  // the short word on a record's pill
  function pill(r) {
    const k = kind(r);
    if (THEFT.has(k)) return k === 'break_in' && !r.amount_gross ? 'Broken into' : 'Stolen';
    return { scam_loss: 'Lost', pay_came_up_short: 'Short', snap_benefits_stolen: 'Stolen' }[k] || ended(r)[0];
  }

  // "What it cost", as [label, value] rows. `spent` is the day's minutes on this and the records that follow
  // from it; `paid` is the paycheck a short-pay record points at.
  function ledger(r, spent, paid) {
    const k = kind(r), g = cents(r.amount_gross), L = lost(r), b = back(r), out = [];
    const what = { car_stolen: 'Car, about ', theft_from_home: 'About ', break_in: 'About ' }[k] || '';
    if (ANSWER.has(k)) {
      out.push(['Lost, earlier', usd(g)], ['Came back', b ? usd(b) : 'Nothing']);
      if (b < g) out.push([k === 'car_theft_claim_paid' ? 'Deductible' : 'Not recovered', usd(Math.round((g - b) * 100) / 100)]);
    } else if (k === 'pay_came_up_short') {
      if (paid) out.push(['Hours worked come to', usd(Math.round((paid + g) * 100) / 100)], ['Paid, before taxes', usd(paid)]);
      out.push(['Missing', usd(g)]);
    } else if (k === 'back_pay') out.push(['Came back', usd(g)]);
    else if (k === 'scam_interrupted') out.push(['Almost sent', usd(g)], ['Lost', 'Nothing']);
    else if (L != null) out.push(['Lost', L ? what + usd(L) : 'Nothing was missing'], L ? ['Came back', /snap/.test(k) ? 'Nothing. It won’t be replaced' : 'Nothing yet'] : null);
    if (spent > 0) out.push(['Time spent today', spent < 60 ? `${spent} min` : `${Math.floor(spent / 60)} h${spent % 60 ? ` ${spent % 60} min` : ''}`]);
    return out.filter(Boolean);
  }
  // one line under the ledger where the figure needs its limits said
  const note = (r) => (kind(r) === 'pay_came_up_short' ? 'An estimate, and partial. The source counts pay below the minimum wage; it misses unpaid overtime and kept tips.' : '');

  window.MVTrust = { is, kind, part, PARTS, PART_SUB, THEFT, ANSWER, lost, back, moved, ended, headline, pill, ledger, note,
    isLoss: (r) => kind(r) === 'scam_loss' && is(r), // counts with the failures, though the payment itself went through
    LINKED: new Set(['card_charge_dispute', 'fraud_alert', 'scam_reported_to_bank', 'police_report', 'car_theft_claim', 'snap_theft_call', 'neighbor_help', 'p2p_transfer', 'pay_came_up_short']) };
})();
