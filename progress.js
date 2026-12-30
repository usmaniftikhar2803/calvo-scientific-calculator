/* Calvo progress store: scores, mistakes and streak, saved on this device */
(function () {
  var KEY = 'calvo_progress_v1';
  function day(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function load() {
    var s; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    return s || { topics: {}, mistakes: {}, days: {}, tests: [] };
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  window.CalvoProgress = {
    load: load,
    /* items: {subject, topic, q, options, answer, explanation, ok, skipped} */
    add: function (items, label, score, max) {
      if (!items.length) return;
      var s = load();
      items.forEach(function (i) {
        var k = i.subject + (i.topic ? ' — ' + i.topic : '');
        var t = s.topics[k] || (s.topics[k] = { right: 0, total: 0 });
        t.total++; if (i.ok) t.right++;
        var id = i.subject + '|' + i.q + '|' + i.answer;
        if (i.ok) delete s.mistakes[id];
        else s.mistakes[id] = { subject: i.subject, topic: i.topic || '', q: i.q, options: i.options, answer: i.answer, explanation: i.explanation || '' };
      });
      s.days[day(new Date())] = 1;
      s.tests.unshift({ at: Date.now(), label: label, score: score, max: max });
      s.tests = s.tests.slice(0, 30);
      save(s);
    },
    streak: function () {
      var s = load(), d = new Date(), n = 0;
      if (!s.days[day(d)]) d.setDate(d.getDate() - 1); /* today not done yet */
      while (s.days[day(d)]) { n++; d.setDate(d.getDate() - 1); }
      return n;
    },
    reset: function () { save({ topics: {}, mistakes: {}, days: {}, tests: [] }); }
  };
})();
