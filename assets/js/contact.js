/* OMODELIGHT TECHNICAL — quote request form (contact.html).
   Saves to the Supabase `messages` table (public insert, admin read).
   If that's unavailable it opens a pre-filled email instead, so an
   enquiry never just disappears. "Send on WhatsApp" builds the same
   message for WhatsApp. */
(function () {
  var form = document.getElementById('contactForm');
  if (!form) return;
  var status = document.getElementById('formStatus');
  var done = document.getElementById('formDone');
  var btn = form.querySelector('[type="submit"]');
  var label = btn.innerHTML;
  var EMAIL = 'omodelighttechnical@gmail.com';
  var WA = '2348020769576';
  var val = function (fd, k) { return String(fd.get(k) || '').trim(); };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    btn.disabled = true;
    btn.textContent = 'Sending…';
    status.hidden = true;

    var fallback = function () {
      var subject = encodeURIComponent('New enquiry — ' + (val(fd, 'service') || 'General'));
      var body = encodeURIComponent(
        'Name: ' + val(fd, 'firstname') + ' ' + val(fd, 'lastname') + '\n' +
        'Email: ' + val(fd, 'email') + '\n' +
        'Phone: ' + (val(fd, 'phone') || '—') + '\n' +
        'Service: ' + val(fd, 'service') + '\n\n' + val(fd, 'message'));
      status.textContent = "We couldn't send that from this page, so your email app is opening with the message filled in. You can also WhatsApp us on +234 802 076 9576.";
      status.hidden = false;
      btn.disabled = false;
      btn.innerHTML = label;
      window.location.href = 'mailto:' + EMAIL + '?subject=' + subject + '&body=' + body;
    };

    if (!(window.OMD && window.OMD.ready)) { fallback(); return; }
    window.OMD.client.from('messages').insert({
      firstname: val(fd, 'firstname'),
      lastname: val(fd, 'lastname'),
      email: val(fd, 'email'),
      phone: val(fd, 'phone') || null,
      service: val(fd, 'service'),
      body: val(fd, 'message'),
    }).then(function (res) {
      if (res && !res.error) {
        form.hidden = true;
        done.hidden = false;
        done.focus();
      } else {
        fallback();
      }
    }, fallback);
  });

  var wa = document.querySelector('[data-wa-form]');
  if (wa) {
    wa.addEventListener('click', function () {
      var fd = new FormData(form);
      var lines = ["Hi Omodelight Technical, I'd like a quote."];
      var name = (val(fd, 'firstname') + ' ' + val(fd, 'lastname')).trim();
      if (name) lines.push('Name: ' + name);
      if (val(fd, 'service')) lines.push('Service: ' + val(fd, 'service'));
      if (val(fd, 'message')) lines.push('', val(fd, 'message'));
      wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    });
  }
})();
