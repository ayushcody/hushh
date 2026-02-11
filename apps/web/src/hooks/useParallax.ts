import { useEffect, useRef, useCallback } from 'react';

/**
 * useParallax - Lightweight scroll-based parallax hook
 * Sets --scroll-y CSS variable for parallax transforms
 * Uses requestAnimationFrame for smooth 60fps updates
 */
export function useParallax() {
    const ticking = useRef(false);

    const updateScrollY = useCallback(() => {
        document.documentElement.style.setProperty('--scroll-y', `${window.scrollY}`);
        ticking.current = false;
    }, []);

    const onScroll = useCallback(() => {
        if (!ticking.current) {
            requestAnimationFrame(updateScrollY);
            ticking.current = true;
        }
    }, [updateScrollY]);

    useEffect(() => {
        // Set initial value
        updateScrollY();

        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [onScroll, updateScrollY]);
}

/**
 * useScrollReveal - IntersectionObserver-based scroll reveal
 * Adds animation classes when elements enter viewport
 */
export function useScrollReveal(
    ref: React.RefObject<HTMLElement>,
    options: {
        threshold?: number;
        rootMargin?: string;
        animationClass?: string;
        once?: boolean;
    } = {}
) {
    const {
        threshold = 0.1,
        rootMargin = '0px 0px -50px 0px',
        animationClass = 'animate-reveal',
        once = true
    } = options;

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add(animationClass);
                        if (once) {
                            observer.unobserve(entry.target);
                        }
                    } else if (!once) {
                        entry.target.classList.remove(animationClass);
                    }
                });
            },
            { threshold, rootMargin }
        );

        observer.observe(element);
        return () => observer.disconnect();
    }, [ref, threshold, rootMargin, animationClass, once]);
}
