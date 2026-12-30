/* OpenExam Toolkit - local, dependency-free scoring engine. */
(function (root) {
  "use strict";
  function parseCSV(input) {
    const text = String(input).replace(/^\uFEFF/, "");
    const rows = []; let row = [], field = "", quoted = false, closed = false;
    function endField() { row.push(field); field = ""; closed = false; }
    function endRow() { endField(); if (row.some(x => x.trim() !== "")) rows.push(row); row = []; }
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"') { if (text[i+1] === '"') { field += '"'; i++; } else { quoted = false; closed = true; } }
        else field += c;
      } else if (c === ",") endField();
      else if (c === "\r" || c === "\n") { if (c === "\r" && text[i+1] === "\n") i++; endRow(); }
      else if (c === '"' && field === "" && !closed) quoted = true;
      else if (closed || c === '"') throw new Error("Malformed CSV: unexpected character after or inside quotes.");
      else field += c;
    }
    if (quoted) throw new Error("Malformed CSV: unclosed quote.");
    if (field !== "" || row.length || closed) endRow();
    return rows;
  }
  function readRows(input) {
    const rows = parseCSV(input);
    if (rows.length < 2) throw new Error("Include a header and at least one question.");
    const headers = rows.shift().map(x => x.trim().toLowerCase());
    const required = ["question", "topic", "correct", "response"];
    if (new Set(headers).size !== headers.length) throw new Error("Duplicate column header.");
    const indices = required.map(x => headers.indexOf(x));
    if (indices.includes(-1)) throw new Error("Required columns: question, topic, correct, response.");
    const seen = new Set();
    return rows.map((r,i) => {
      if (r.length !== headers.length) throw new Error("Row " + (i+2) + " has an incorrect column count.");
      const [id,topic,correct,response] = indices.map(j => (r[j] || "").trim());
      if (!id || !topic || !correct) throw new Error("Row " + (i+2) + ": question, topic and correct answer are required.");
      if (seen.has(id)) throw new Error("Duplicate question ID: " + id);
      seen.add(id);
      return {id,topic,correct:correct.toUpperCase(),response:response.toUpperCase()};
    });
  }
  const round = x => Number(x.toFixed(8));
  function score(rows, marks, penalty) {
    if (!Number.isFinite(marks) || marks <= 0 || !Number.isFinite(penalty) || penalty < 0) throw new Error("Use positive correct marks and a non-negative penalty.");
    const init = () => ({total:0,correct:0,wrong:0,blank:0,score:0,max:0,accuracy:0});
    const update = (s,status,points) => { s.total++; s[status]++; s.score = round(s.score+points); s.max = round(s.max+marks); const a=s.correct+s.wrong; s.accuracy = a ? 100*s.correct/a : null; };
    const summary=init(), topics=new Map();
    const detail=rows.map(r=>{
      const status=!r.response?"blank":r.response===r.correct?"correct":"wrong";
      const points=status==="correct"?marks:status==="wrong"?-penalty:0;
      if(!topics.has(r.topic))topics.set(r.topic,init());
      update(summary,status,points); update(topics.get(r.topic),status,points);
      return {...r,status,points:round(points)};
    });
    return {summary,topics:[...topics].map(([name,s])=>({name,...s})).sort((a,b)=>(a.score/a.max)-(b.score/b.max)),detail};
  }
  function safeCSV(value) {
    let s=String(value??"");
    if (/^[\s]*[=+\-@\t\r]/.test(s) && typeof value !== "number") s="'"+s;
    return '"'+s.replace(/"/g,'""')+'"';
  }
  function exportCSV(result) {
    return [["question","topic","correct","response","status","marks"],...result.detail.map(r=>[r.id,r.topic,r.correct,r.response,r.status,r.points])].map(r=>r.map(safeCSV).join(",")).join("\r\n");
  }
  const api={parseCSV,readRows,score,exportCSV};
  if (typeof module !== "undefined" && module.exports) module.exports=api; else root.OpenExam=api;
})(globalThis);
