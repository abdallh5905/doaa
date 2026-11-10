(function () {
    // Mobile menu
    var hamburger = document.querySelector('.hamburger');
    var mobileMenu = document.querySelector('.mobile-menu');
    function setMenu(open) {
        hamburger.classList.toggle('active', open);
        mobileMenu.classList.toggle('active', open);
        hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
        hamburger.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    }
    if (hamburger && mobileMenu) {
        hamburger.addEventListener('click', function () {
            setMenu(!mobileMenu.classList.contains('active'));
        });
        mobileMenu.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () { setMenu(false); });
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && mobileMenu.classList.contains('active')) setMenu(false);
        });
    }

    // Header background on scroll (home page only; inner pages keep a solid header)
    var header = document.querySelector('header');
    if (header && !header.hasAttribute('data-solid')) {
        var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 40); };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    document.querySelectorAll('[data-year]').forEach(function (el) {
        el.textContent = new Date().getFullYear();
    });

    // Booking form -> WhatsApp message
    var form = document.getElementById('booking-form');
    if (form) {
        var field = function (name) { return form.elements.namedItem(name); };
        var trip = new URLSearchParams(window.location.search).get('trip');
        if (trip) {
            Array.prototype.forEach.call(field('trip').options, function (opt) {
                if (opt.getAttribute('data-key') === trip) field('trip').value = opt.value;
            });
            if (trip === 'seat') field('hotel').value = 'بدون فندق';
        }
        var today = new Date();
        today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
        field('date').min = today.toISOString().slice(0, 10);

        var errorBox = form.querySelector('.form-error');
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (!form.checkValidity()) {
                errorBox.hidden = false;
                form.reportValidity();
                return;
            }
            errorBox.hidden = true;
            var lines = [
                'السلام عليكم، أرغب في حجز رحلة عمرة من الرياض',
                '',
                'الاسم: ' + field('name').value.trim(),
                'الجوال: ' + field('phone').value.trim(),
                'الباقة: ' + field('trip').value,
                'عدد الأفراد: ' + field('people').value
            ];
            if (field('hotel').value) lines.push('فئة الفندق: ' + field('hotel').value);
            if (field('date').value) lines.push('التاريخ المفضل: ' + field('date').value);
            if (field('notes').value.trim()) lines.push('ملاحظات: ' + field('notes').value.trim());
            window.location.href = 'https://wa.me/' + form.getAttribute('data-wa') + '?text=' + encodeURIComponent(lines.join('\n'));
        });
    }

    // Gallery lightbox
    var links = document.querySelectorAll('[data-lightbox]');
    if (links.length) {
        var box = document.createElement('div');
        box.className = 'lightbox';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.setAttribute('aria-label', 'عرض الصورة');
        box.innerHTML = '<button class="lightbox-close" type="button" aria-label="إغلاق"><i class="fas fa-xmark"></i></button><img alt=""><p class="lightbox-caption"></p>';
        document.body.appendChild(box);
        var img = box.querySelector('img');
        var caption = box.querySelector('.lightbox-caption');
        var closeBtn = box.querySelector('.lightbox-close');
        var lastLink = null;
        var close = function () {
            box.classList.remove('open');
            img.removeAttribute('src');
            if (lastLink) lastLink.focus();
        };
        links.forEach(function (link) {
            link.addEventListener('click', function (e) {
                e.preventDefault();
                lastLink = link;
                img.src = link.href;
                img.alt = link.getAttribute('data-caption') || '';
                caption.textContent = link.getAttribute('data-caption') || '';
                box.classList.add('open');
                closeBtn.focus();
            });
        });
        box.addEventListener('click', function (e) { if (e.target === box) close(); });
        closeBtn.addEventListener('click', close);
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && box.classList.contains('open')) close();
        });
    }
})();
