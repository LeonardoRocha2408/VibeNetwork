export function intersectObserver(target: HTMLElement, callback: () => void) {
    const observer = new IntersectionObserver(
        entries => {
            if(entries[0].isIntersecting)
                callback();
        },
        {
            rootMargin: "300px"
        }
    )
    observer.observe(target);

    return () => observer.disconnect();
}