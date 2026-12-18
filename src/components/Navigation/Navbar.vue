<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue';
import { LogIn, Menu, User, X } from 'lucide-vue-next';
import PremiumLanguageSelector from '../LanguageSelector/PremiumLanguageSelector.vue';
import { getTranslation, type SupportedLanguage } from '@/i18n/i18n.ts';

const props = defineProps<{
  lang?: SupportedLanguage;
}>();

function useLangFromPath(): SupportedLanguage {
  if (typeof window === 'undefined') return 'en';
  const seg = window.location.pathname.split('/').filter(Boolean)[0];
  if (seg === 'en' || seg === 'es' || seg === 'fr') return seg as SupportedLanguage;
  return 'en';
}

const lang = computed(() => props.lang || useLangFromPath());
const menuOpen = ref(false);
const scrolled = ref(false);
const langPath = computed(() => '/' + lang.value + '/');
const contactPath = computed(() => langPath.value + '#contact');
const mobileMenu = ref<HTMLElement | null>(null);
const menuButton = ref<HTMLButtonElement | null>(null);
const inertedElements: HTMLElement[] = [];
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function focusablesIn(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement,
  );
}

function setBackgroundInert(inert: boolean) {
  if (inert) {
    const keep = [mobileMenu.value, menuButton.value];
    Array.from(document.body.children).forEach((child) => {
      const el = child as HTMLElement;
      if (['SCRIPT', 'STYLE', 'LINK', 'TEMPLATE'].includes(el.tagName)) return;
      if (keep.some((node) => node && el.contains(node))) return;
      if (!el.inert) {
        el.inert = true;
        inertedElements.push(el);
      }
    });
  } else {
    inertedElements.forEach((el) => {
      el.inert = false;
    });
    inertedElements.length = 0;
  }
}

function setMenuState(open: boolean) {
  menuOpen.value = open;
  document.body.style.overflow = open ? 'hidden' : '';
  if (mobileMenu.value) {
    mobileMenu.value.classList.toggle('translate-x-full', !open);
    mobileMenu.value.classList.toggle('translate-x-0', open);
    mobileMenu.value.inert = !open;
    mobileMenu.value.setAttribute('aria-hidden', open ? 'false' : 'true');
  }
  document.getElementById('menu-icon')?.classList.toggle('hidden', open);
  document.getElementById('close-icon')?.classList.toggle('hidden', !open);
  menuButton.value?.classList.toggle('invisible', open);
  menuButton.value?.classList.toggle('pointer-events-none', open);
  setBackgroundInert(open);
  if (open) {
    requestAnimationFrame(() => {
      focusablesIn(mobileMenu.value)[0]?.focus();
    });
  }
}

function closeMenuAndRestoreFocus() {
  if (!menuOpen.value) return;
  setMenuState(false);
  menuButton.value?.focus();
}

function handleKeydown(e: KeyboardEvent) {
  if (!menuOpen.value) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeMenuAndRestoreFocus();
    return;
  }
  if (e.key !== 'Tab') return;
  const items = focusablesIn(mobileMenu.value);
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement as HTMLElement | null;
  if (e.shiftKey && (active === first || !mobileMenu.value?.contains(active))) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && (active === last || !mobileMenu.value?.contains(active))) {
    e.preventDefault();
    first.focus();
  }
}

let desktopQuery: MediaQueryList | null = null;

function syncMenuWithViewport() {
  if (desktopQuery?.matches && menuOpen.value) {
    setMenuState(false);
  }
}

function handleScroll() {
  scrolled.value = window.scrollY > 50;
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll);
  desktopQuery = window.matchMedia('(min-width: 1024px)');
  desktopQuery.addEventListener('change', syncMenuWithViewport);
  document.addEventListener('keydown', handleKeydown);
  const fallback = (window as any).__oeMenuFallback;
  const wasOpen = fallback?.isOpen?.() ?? false;
  if (menuButton.value) menuButton.value.dataset.vueReady = 'true';
  fallback?.release?.();
  setMenuState(wasOpen);
  handleScroll();
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
  desktopQuery?.removeEventListener('change', syncMenuWithViewport);
  document.removeEventListener('keydown', handleKeydown);
  setBackgroundInert(false);
  document.body.style.overflow = '';
});

function handleLinkClick(e: MouseEvent) {
  const link = (e.currentTarget as HTMLAnchorElement);
  const href = link.getAttribute('href') || '';

  if (typeof window === 'undefined') return;

  const currentPath = window.location.pathname;
  const isHome =
    currentPath === `/${lang.value}/` ||
    currentPath === `/${lang.value}` ||
    currentPath === '/';

  if (href.includes('#') && isHome) {
    const anchor = href.split('#')[1];
    const targetEl = document.getElementById(anchor);
    if (targetEl) {
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth' });
      history.pushState(null, '', `#${anchor}`);
      if (menuOpen.value) toggleMenu();
    }
  }
}

function toggleMenu() {
  setMenuState(!menuOpen.value);
}

const navLinks = [
  { key: 'portfolio', href: `/${lang.value}/#portfolio`, i18n: 'nav.portfolio' },
  { key: 'services', href: `/${lang.value}/#services`, i18n: 'nav.services' },
  { key: 'about', href: `/${lang.value}/#about`, i18n: 'nav.about' },
  { key: 'blog', href: `/${lang.value}/blog`, i18n: 'nav.blog' },
];
</script>

<template>
  <nav
    id="main-nav"
    class="fixed top-0 left-0 w-full z-[60] transition-all duration-500 py-6"
    :class="scrolled ? 'bg-ash-950/50 backdrop-blur-xl py-4' : 'py-6'"
  >
    <div class="max-w-7xl mx-auto px-6 flex items-center justify-between">
      <a
        :href="langPath"
        class="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 focus-visible:ring-offset-2 focus-visible:ring-offset-ash-950 rounded-lg"
      >
        <div class="w-10 h-10 relative">
          <img
            src="/Shield.svg"
            alt="Orange Ember Shield"
            class="w-full h-full object-contain filter drop-shadow-[0_0_8px_rgba(255,91,13,0.5)] group-hover:scale-110 transition-transform duration-300"
          />
        </div>
        <span class="text-white font-bold text-xl tracking-tight hidden sm:block">
          Orange <span class="text-ember-400">Ember</span>
        </span>
      </a>

      <div class="hidden lg:flex items-center gap-6 xl:gap-8">
        <a
          v-for="link in navLinks"
          :key="link.key"
          :href="link.href"
          :data-i18n="link.i18n"
          class="text-sm font-medium text-gray-300 hover:text-ember-400 transition-colors uppercase tracking-widest whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 rounded"
          @click="handleLinkClick"
        >
          {{ getTranslation(link.i18n, lang) }}
        </a>
        <a
          :href="contactPath"
          class="px-5 py-2 border border-ember-500/30 rounded-full text-sm font-semibold text-white bg-void-500/20 hover:bg-ember-600 transition-all duration-300 hover:shadow-[0_0_15px_rgba(255,91,13,0.3)] whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
          @click="handleLinkClick"
        >
          {{ getTranslation('nav.workWithUs', lang) }}
        </a>
        <a
          href="https://buymeacoffee.com/seobryn"
          target="_blank"
          rel="noopener noreferrer"
          class="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 hover:border-amber-500/50 transition-all duration-300 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
          title="Support us on Buy Me a Coffee"
        >
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2 21h18v-2H2v2zm2-4h14V9H4v8zm2-6h10v2H6V11zm2-4h6v2H8V7z" />
          </svg>
          {{ getTranslation('nav.donate', lang) }}
        </a>
        <PremiumLanguageSelector :lang="lang" id="desktop-lang-selector" />
        <a
          href="/admin"
          class="flex items-center justify-center w-10 h-10 rounded-full bg-white/5 border border-white/10 text-gray-400 hover:text-ember-400 hover:border-ember-500/50 transition-all duration-300 group/nav-login focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
          title="Admin"
        >
          <LogIn class="h-5 w-5 group-hover/nav-login:scale-110 transition-transform" />
        </a>
      </div>

      <button
        id="mobile-menu-btn"
        ref="menuButton"
        type="button"
        aria-controls="mobile-menu"
        :aria-expanded="menuOpen ? 'true' : 'false'"
        class="lg:hidden text-white hover:text-ember-400 transition-colors z-50 relative focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 rounded"
        @click="toggleMenu"
      >
        <span id="menu-icon" class="block">
          <Menu class="w-8 h-8 transition-transform duration-300" />
        </span>
        <span id="close-icon" class="hidden absolute top-0 left-0">
          <X class="w-8 h-8 transition-transform duration-300" />
        </span>
      </button>
    </div>
  </nav>

  <div
    id="mobile-menu"
    ref="mobileMenu"
    inert
    class="fixed inset-0 bg-ash-950/95 backdrop-blur-2xl z-50 flex flex-col items-center overflow-y-auto overscroll-contain py-24 translate-x-full transition-transform duration-500 ease-in-out lg:hidden text-center"
  >
    <button
      id="mobile-menu-close"
      type="button"
      aria-label="Cerrar menú"
      class="absolute top-24 right-6 z-10 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white hover:text-ember-400 hover:border-ember-500/50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
      @click="closeMenuAndRestoreFocus"
    >
      <X class="w-7 h-7" />
    </button>
    <div class="flex flex-col items-center gap-8 m-auto">
      <a
        v-for="link in navLinks"
        :key="link.key"
        :href="link.href"
        :data-i18n="link.i18n"
        class="mobile-link text-2xl font-bold text-white hover:text-ember-400 transition-colors uppercase tracking-widest focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 rounded"
        @click="handleLinkClick"
      >
        {{ getTranslation(link.i18n, lang) }}
      </a>
      <a
        :href="contactPath"
        class="mobile-link px-8 py-3 mt-4 border border-ember-500/30 rounded-full text-lg font-bold text-white bg-void-500/20 hover:bg-ember-600 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
        @click="handleLinkClick"
      >
        {{ getTranslation('nav.workWithUs', lang) }}
      </a>
      <a
        href="https://buymeacoffee.com/seobryn"
        target="_blank"
        rel="noopener noreferrer"
        class="mobile-link flex items-center gap-2 px-6 py-3 mt-4 rounded-full text-base font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500"
        @click="menuOpen && toggleMenu()"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M2 21h18v-2H2v2zm2-4h14V9H4v8zm2-6h10v2H6V11zm2-4h6v2H8V7z" />
        </svg>
        {{ getTranslation('nav.donate', lang) }}
      </a>
      <div class="mt-4 flex flex-col items-center gap-6">
        <PremiumLanguageSelector :lang="lang" id="mobile-lang-selector" />
        <a
          href="/admin"
          class="mobile-link flex items-center gap-3 text-lg font-medium text-gray-400 hover:text-ember-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-500 rounded"
          @click="menuOpen && toggleMenu()"
        >
          <User class="h-6 w-6" />
          Admin
        </a>
      </div>
    </div>
  </div>
</template>
