/**
 * Topwell — site.js
 * Design: Interface (interfacecardiff.com)
 *
 * Modules:
 *  1. Init
 *  2. Hero entrance animation
 *  3. Scroll reveals (IntersectionObserver)
 *     — 2 and 3 run first, right after init, so that if anything later in
 *       this file throws, the page has already been made visible.
 *  4. Header: light text over hero, dark text elsewhere
 *  5. Enquiry list (client-side "add to enquiry", no checkout)
 *  6. Product page — "Add to enquiry" button
 *  7. Hero video — responsive poster + reduced-motion
 *  8. FAQ accordion
 *  9. Products dropdown
 *  10. Mobile nav toggle
 *  11. Materials filter
 *  12. Quote form (async submit)
 *  13. Chat widget
 *  14. Cookie consent banner
 *  15. Locale / currency modal
 */

;(function () {
  'use strict'

  /* ── 1. Init ─────────────────────────────────────── */
  document.documentElement.classList.remove('no-js')
  // Arms the hide-then-reveal CSS (see SCROLL REVEAL ANIMATIONS in
  // styles.css) now that this script has actually started running. Content
  // is visible by default in CSS specifically so that if this file never
  // loads at all — blocked by a browser extension, a network failure — the
  // page still shows everything instead of sitting at opacity:0 forever.
  document.documentElement.classList.add('reveal-armed')

  /* ── 2. Hero entrance animation ───────────────────── */
  const hero = document.querySelector('.hero')

  if (hero) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        hero.classList.add('is-ready')
      })
    })
  }

  /* ── 3. Scroll reveals ─────────────────────────────── */
  const revealConfig = {
    threshold: 0.12,
    rootMargin: '0px 0px -60px 0px',
  }

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        revealObserver.unobserve(entry.target)
      }
    })
  }, revealConfig)

  document
    .querySelectorAll('.js-reveal-section, .js-reveal-up, .js-reveal-fade, .js-reveal-media')
    .forEach((el) => revealObserver.observe(el))

  /* ── 4. Header: light text over the hero, dark text elsewhere ── */
  const header = document.getElementById('header')
  const heroSection = document.querySelector('.hero')

  function updateHeader() {
    if (!header) return
    if (!heroSection) {
      header.classList.remove('header--on-hero')
      return
    }
    const heroBottom = heroSection.getBoundingClientRect().bottom
    header.classList.toggle('header--on-hero', heroBottom > header.offsetHeight)
  }

  window.addEventListener('scroll', updateHeader, { passive: true })
  updateHeader()

  /* ── 5. Enquiry list — a small localStorage-backed list of products the
     visitor wants quoted, no accounts/checkout involved. Products get added
     from a product page, reviewed/removed on the quote form, and folded into
     the quote submission when it's sent. ── */
  const ENQUIRY_KEY = 'topwell-enquiry'

  const Enquiry = {
    get() {
      try {
        const items = JSON.parse(localStorage.getItem(ENQUIRY_KEY) || '[]')
        return Array.isArray(items) ? items : []
      } catch {
        return []
      }
    },
    save(items) {
      localStorage.setItem(ENQUIRY_KEY, JSON.stringify(items))
      Enquiry.updateBadge()
    },
    add(item) {
      const items = Enquiry.get()
      if (!items.some((i) => i.slug === item.slug)) {
        items.push(item)
        Enquiry.save(items)
      }
    },
    remove(slug) {
      Enquiry.save(Enquiry.get().filter((i) => i.slug !== slug))
    },
    clear() {
      localStorage.removeItem(ENQUIRY_KEY)
      Enquiry.updateBadge()
    },
    updateBadge() {
      const link = document.getElementById('headerEnquiry')
      const count = document.getElementById('headerEnquiryCount')
      if (!link || !count) return
      const total = Enquiry.get().length
      count.textContent = String(total)
      link.classList.toggle('has-items', total > 0)
    },
  }

  Enquiry.updateBadge()

  /* ── 6. Product page — "Add to enquiry" button ───── */
  const enquiryAddBtn = document.querySelector('[data-enquiry-add]')

  if (enquiryAddBtn) {
    const slug = enquiryAddBtn.dataset.enquiryAdd
    const name = enquiryAddBtn.dataset.enquiryName
    const quoteValue = enquiryAddBtn.dataset.enquiryValue
    const defaultLabel = enquiryAddBtn.textContent
    const viewEnquiryLink = document.getElementById('viewEnquiryLink')

    const syncState = () => {
      const inList = Enquiry.get().some((i) => i.slug === slug)
      enquiryAddBtn.textContent = inList ? 'Added to enquiry ✓' : defaultLabel
      enquiryAddBtn.classList.toggle('is-added', inList)
      if (viewEnquiryLink) viewEnquiryLink.hidden = Enquiry.get().length === 0
    }

    syncState()

    enquiryAddBtn.addEventListener('click', () => {
      const inList = Enquiry.get().some((i) => i.slug === slug)
      if (inList) {
        Enquiry.remove(slug)
      } else {
        Enquiry.add({ slug, name, quoteValue })
      }
      syncState()
    })
  }

  /* ── 7. Hero video — responsive poster + reduced-motion ── */
  const heroVideo = document.getElementById('heroVideo')

  if (heroVideo) {
    const mobileQuery = window.matchMedia('(max-width: 768px)')
    const setPoster = () => {
      heroVideo.poster = mobileQuery.matches ? 'assets/topwell-loop-hero-poster-mobile.jpg' : 'assets/topwell-loop-hero-poster.jpg'
    }
    setPoster()
    mobileQuery.addEventListener('change', setPoster)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reducedMotion.matches) {
      heroVideo.removeAttribute('autoplay')
      heroVideo.pause()
    }
  }

  /* ── 8. FAQ Accordion ─────────────────────────────── */
  const accordion = document.querySelector('.accordion')

  if (accordion) {
    accordion.querySelectorAll('.accordion__panel').forEach((panel) => {
      const content = panel.innerHTML
      panel.innerHTML = `<div class="accordion__panel-inner">${content}</div>`
    })

    accordion.addEventListener('click', (e) => {
      const trigger = e.target.closest('.accordion__trigger')
      if (!trigger) return

      const item = trigger.closest('.accordion__item')
      const isOpen = item.classList.contains('is-open')

      accordion.querySelectorAll('.accordion__item').forEach((i) => {
        i.classList.remove('is-open')
        i.querySelector('.accordion__trigger').setAttribute('aria-expanded', 'false')
      })

      if (!isOpen) {
        item.classList.add('is-open')
        trigger.setAttribute('aria-expanded', 'true')
      }
    })
  }

  /* ── 9. Products dropdown ───────────────────────── */
  const productsTrigger = document.getElementById('productsTrigger')
  const productsDropdown = document.getElementById('productsDropdown')

  if (productsTrigger && productsDropdown) {
    const closeDropdown = () => {
      productsTrigger.setAttribute('aria-expanded', 'false')
      productsDropdown.classList.remove('is-open')
    }

    productsTrigger.addEventListener('click', (e) => {
      e.stopPropagation()
      const expanded = productsTrigger.getAttribute('aria-expanded') === 'true'
      productsTrigger.setAttribute('aria-expanded', String(!expanded))
      productsDropdown.classList.toggle('is-open', !expanded)
    })

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.header__nav-item--dropdown')) closeDropdown()
    })

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDropdown()
    })
  }

  /* ── 10. Mobile nav ───────────────────────────────── */
  const toggle = document.getElementById('headerToggle')
  const nav = document.getElementById('headerNav')

  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true'
      toggle.setAttribute('aria-expanded', String(!expanded))
      nav.classList.toggle('is-open', !expanded)
      document.body.style.overflow = expanded ? '' : 'hidden'
    })

    nav.querySelectorAll('.header__nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        toggle.setAttribute('aria-expanded', 'false')
        nav.classList.remove('is-open')
        document.body.style.overflow = ''
      })
    })
  }

  /* ── 11. Materials filter ─────────────────────────── */
  const filterButtons = document.querySelectorAll('.materials__filter')

  if (filterButtons.length) {
    const cards = document.querySelectorAll('.material-card')

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('is-active'))
        btn.classList.add('is-active')

        const filter = btn.dataset.filter
        cards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter
          card.classList.toggle('is-hidden', !match)
        })
      })
    })
  }

  /* ── 12. Quote form — loading state on native submit ─ */
  const quoteForm = document.getElementById('quoteForm')

  if (quoteForm) {
    const enquiryList = document.getElementById('enquiryList')

    const renderEnquiryChips = () => {
      if (!enquiryList) return
      const items = Enquiry.get()
      if (!items.length) {
        enquiryList.hidden = true
        enquiryList.innerHTML = ''
        return
      }
      enquiryList.hidden = false
      enquiryList.innerHTML = '<p class="form-label">Products in this enquiry</p><div class="enquiry-chips">' +
        items.map((item) => {
          const name = item.name.replace(/</g, '&lt;')
          return `<span class="enquiry-chip">${name}<button type="button" class="enquiry-chip__remove" data-remove="${item.slug}" aria-label="Remove ${name}">&times;</button></span>`
        }).join('') +
        '</div>'

      const values = new Set(items.map((item) => item.quoteValue))
      values.forEach((value) => {
        const box = quoteForm.querySelector(`input[name="productType"][value="${CSS.escape(value)}"]`)
        if (box) box.checked = true
      })
    }

    renderEnquiryChips()

    if (enquiryList) {
      enquiryList.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-remove]')
        if (!btn) return
        Enquiry.remove(btn.dataset.remove)
        renderEnquiryChips()
      })
    }

    quoteForm.addEventListener('submit', () => {
      // Checkboxes only capture broad categories (T-shirts/Trousers/etc) —
      // fold the exact product names from the enquiry list into the
      // description so the specific items requested reach the lead record
      // and the team-notification email, not just the coarse category.
      const items = Enquiry.get()
      if (items.length) {
        const description = document.getElementById('f-description')
        const names = items.map((item) => item.name).join(', ')
        const note = `Products requested via site: ${names}\n\n`
        if (description && !description.value.startsWith('Products requested via site:')) {
          description.value = note + description.value
        }
      }

      const submitBtn = document.getElementById('quoteSubmit')
      submitBtn.disabled = true
      submitBtn.textContent = submitBtn.dataset.sendingText || 'Sending…'
      // Native form submission proceeds — server renders quote-confirm.ejs or re-renders
      // quote.ejs with a validation error, so no fetch/preventDefault needed here.
    })
  }

  // Enquiry cleared after a successful submission.
  if (document.querySelector('.quote-confirm')) {
    Enquiry.clear()
  }

  /* ── 13. Chat widget ──────────────────────────────── */
  const chatWidget = document.getElementById('chatWidget')

  if (chatWidget) {
    const toggleBtn = document.getElementById('chatToggle')
    const closeBtn = document.getElementById('chatClose')
    const panel = document.getElementById('chatPanel')
    const messagesEl = document.getElementById('chatMessages')
    const form = document.getElementById('chatForm')
    const input = document.getElementById('chatInput')
    const region = chatWidget.dataset.region

    const history = []
    let capturedEmail = null
    let exchangeCount = 0

    function openPanel() {
      panel.hidden = false
      toggleBtn.setAttribute('aria-expanded', 'true')
      input.focus()
    }

    function closePanel() {
      panel.hidden = true
      toggleBtn.setAttribute('aria-expanded', 'false')
    }

    toggleBtn.addEventListener('click', () => {
      panel.hidden ? openPanel() : closePanel()
    })
    closeBtn.addEventListener('click', closePanel)

    function appendMessage(role, text) {
      const el = document.createElement('div')
      el.className = `chat-msg chat-msg--${role}`
      el.textContent = text
      messagesEl.appendChild(el)
      messagesEl.scrollTop = messagesEl.scrollHeight
      return el
    }

    const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/

    form.addEventListener('submit', async (e) => {
      e.preventDefault()
      const message = input.value.trim()
      if (!message) return

      appendMessage('user', message)
      history.push({ role: 'user', content: message })
      input.value = ''
      exchangeCount += 1

      const emailMatch = message.match(EMAIL_RE)
      if (emailMatch) capturedEmail = emailMatch[0]

      const pending = appendMessage('pending', 'Typing…')

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message, history, region, email: capturedEmail }),
        })
        const data = await res.json()
        pending.remove()

        if (!res.ok) {
          appendMessage('assistant', data.error || 'Sorry, something went wrong.')
          return
        }

        appendMessage('assistant', data.reply)
        history.push({ role: 'assistant', content: data.reply })
      } catch (err) {
        pending.remove()
        appendMessage('assistant', "Sorry, I'm having trouble responding right now. Please try the quote form instead.")
      }
    })
  }

  /* ── 14. Cookie consent banner ─────────────────────── */
  const cookieBanner = document.getElementById('cookieBanner')
  const cookieBannerDismiss = document.getElementById('cookieBannerDismiss')

  if (cookieBanner && cookieBannerDismiss) {
    const STORAGE_KEY = 'topwell-cookie-notice-dismissed'

    if (!localStorage.getItem(STORAGE_KEY)) {
      cookieBanner.hidden = false
      requestAnimationFrame(() => {
        requestAnimationFrame(() => cookieBanner.classList.add('is-visible'))
      })
    }

    cookieBannerDismiss.addEventListener('click', () => {
      localStorage.setItem(STORAGE_KEY, '1')
      cookieBanner.classList.remove('is-visible')
      setTimeout(() => { cookieBanner.hidden = true }, 300)
    })
  }

  /* ── 15. Locale / currency modal ───────────────────── */
  const localeModal = document.getElementById('localeModal')

  if (localeModal) {
    const DISMISS_KEY = 'topwell-locale-dismissed'
    const closeBtn = document.getElementById('localeModalClose')
    const backdrop = document.getElementById('localeModalBackdrop')

    function hasCookie(name) {
      return document.cookie.split('; ').some((row) => row.startsWith(name + '='))
    }

    function openModal() {
      localeModal.hidden = false
      requestAnimationFrame(() => {
        requestAnimationFrame(() => localeModal.classList.add('is-visible'))
      })
    }

    function closeModal() {
      localStorage.setItem(DISMISS_KEY, '1')
      localeModal.classList.remove('is-visible')
      setTimeout(() => { localeModal.hidden = true }, 300)
    }

    if (!hasCookie('topwell-currency') && !localStorage.getItem(DISMISS_KEY)) {
      openModal()
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal)
    if (backdrop) backdrop.addEventListener('click', closeModal)

    const footerTrigger = document.getElementById('footerLocaleTrigger')
    if (footerTrigger) footerTrigger.addEventListener('click', openModal)

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !localeModal.hidden) closeModal()
    })
  }

})()
