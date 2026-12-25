// Each video is a picture until it's pressed, so YouTube loads nothing heavy for people who don't watch.
document.querySelectorAll('[data-video]').forEach(link => {
    link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        const player = document.createElement('iframe');
        player.className = link.className;
        player.src = `https://www.youtube-nocookie.com/embed/${link.dataset.video}?autoplay=1&rel=0`;
        player.title = link.querySelector('.title').textContent;
        player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        // YouTube refuses to play when it can't see which site is asking.
        player.referrerPolicy = 'strict-origin-when-cross-origin';
        link.replaceWith(player);
        player.focus();
    });
});
