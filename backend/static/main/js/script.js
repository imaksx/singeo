function onReady(callback) {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", callback);
  } else {
    callback();
  }
}

YourNamespace = {
  index: {
    init: function () {
      onReady(() => {
        const projectsMap = document.querySelector(".projects__map");
        const mobileMap = window.matchMedia("(max-width: 576px)");
        const header = document.querySelector(".header");
        let openCard = null;

        function positionCard() {
          if (!openCard || mobileMap.matches || !projectsMap || !header) return;
          const gap = 12;
          const pin = openCard.parentElement.getBoundingClientRect();
          const card = openCard.getBoundingClientRect();
          const viewport = document.documentElement;
          const maxLeft = viewport.clientWidth - gap - card.width;
          const maxTop = viewport.clientHeight - gap - card.height;
          const headerBottom = header.getBoundingClientRect().bottom + gap;
          const minTop = headerBottom <= maxTop ? Math.max(gap, headerBottom) : gap;
          const left = Math.max(gap, Math.min(pin.left + (pin.width - card.width) / 2, maxLeft));
          const viewportTop = Math.max(minTop, Math.min(pin.top + (pin.height - card.height) / 2, maxTop));
          // Keep the popup with the map when the whole section scrolls away.
          const map = projectsMap.getBoundingClientRect();
          const top = Math.min(map.bottom, Math.max(map.top - card.height, viewportTop));
          openCard.style.setProperty("--popup-left", (left - pin.left) + "px");
          openCard.style.setProperty("--popup-top", (top - pin.top) + "px");
        }

        const cardObserver = new ResizeObserver(positionCard);
        function closeCard(restoreFocus = false) {
          if (!openCard) return;
          const pin = openCard.previousElementSibling;
          cardObserver.unobserve(openCard);
          openCard.classList.remove("active");
          openCard = null;
          if (restoreFocus) {
            pin?.focus({ preventScroll: true });
          }
        }

        if (projectsMap) {
          projectsMap.addEventListener("click", event => {
            if (event.target.closest(".project__map__item__button__close")) {
              closeCard(true);
              return;
            }
            const pin = event.target.closest(".project__map__item__button");
            if (!pin) return;
            const targetCard = pin.nextElementSibling;
            if (openCard === targetCard) {
              closeCard(false);
              return;
            }
            closeCard(false);
            openCard = targetCard;
            openCard.classList.add("active");
            positionCard();
            cardObserver.observe(openCard);
          });

          document.addEventListener("click", event => {
            if (!openCard) return;
            if (
              event.target.closest(".project__map__item__inner") ||
              event.target.closest(".project__map__item__button")
            ) {
              return;
            }
            closeCard(false);
          });

          document.addEventListener("keydown", event => {
            if (event.key === "Escape" && openCard) {
              closeCard(true);
            }
          });

          window.addEventListener("resize", positionCard);
          window.addEventListener("scroll", positionCard, { passive: true });
        }

        const animateElems = document.querySelectorAll(".scroll_animate");
        if (animateElems.length > 0) {
          window.addEventListener("scroll", animateOnScroll);
          function animateOnScroll() {
            for (let index = 0; index < animateElems.length; index++) {
              const animateElem = animateElems[index];
              const animateElemHight = animateElem.offsetHeight;
              const animateElemPosY = getCoords(animateElem).top;
              const animateDelay = 10;
              const clientHeight = window.innerHeight;

              let animateElemPoint = clientHeight - animateElemHight / animateDelay;
              if (animateElemHight > clientHeight) animateElemPoint = clientHeight - clientHeight / animateDelay;

              if (scrollY > animateElemPosY - animateElemPoint) animateElem.classList.add("visible");
            }
          }

          animateOnScroll();

          function getCoords(elem) {
            let box = elem.getBoundingClientRect();

            return {
              top: box.top + window.pageYOffset,
              right: box.right + window.pageXOffset,
              bottom: box.bottom + window.pageYOffset,
              left: box.left + window.pageXOffset,
            };
          }
        }
      });
    },
  },
  products: {
    init: function () {
      const moreButton = document.querySelector(".products__button__more");
      const productsRow = document.querySelector(".products__row");
      if (!moreButton || !productsRow) {
        return;
      }

      let counter = 1;
      let isLoading = false;
      let prefetchedPage = null;

      async function getProducts(page) {
        const res = await fetch(`ajax/${page}`, { method: "GET" });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      }

      function createProductCard(item) {
        const card = document.createElement("div");
        card.className = "card";

        const previewLink = document.createElement("a");
        previewLink.href = item.detail_url || "#";
        previewLink.className = "card__prev";
        if (item.preview) {
          const img = document.createElement("img");
          img.src = item.preview;
          img.alt = item.name || "";
          previewLink.appendChild(img);
        } else {
          const placeholder = document.createElement("p");
          placeholder.textContent = "Изображение отсутствует";
          previewLink.appendChild(placeholder);
        }

        const content = document.createElement("div");
        content.className = "card__content";

        const title = document.createElement("div");
        title.className = "card__title";
        title.textContent = item.name || "";

        const desc = document.createElement("div");
        desc.className = "card__desc";
        desc.textContent = item.short_description || "";

        const button = document.createElement("a");
        button.href = item.detail_url || "#";
        button.className = "button button__accent card__button";
        const span = document.createElement("span");
        span.textContent = "Смотреть";
        button.appendChild(span);

        content.append(title, desc, button);
        card.append(previewLink, content);
        return card;
      }

      moreButton.style.display = "none";
      getProducts(counter)
        .then((data) => {
          const items = Array.isArray(data.products) ? data.products : [];
          if (items.length > 0) {
            prefetchedPage = data;
            moreButton.style.display = "";
          }
        })
        .catch(() => {
          moreButton.style.display = "";
        });

      moreButton.addEventListener("click", async () => {
        if (isLoading) {
          return;
        }
        isLoading = true;
        moreButton.disabled = true;

        try {
          const res = prefetchedPage || (await getProducts(counter));
          prefetchedPage = null;

          const items = Array.isArray(res.products) ? res.products : [];
          const fragment = document.createDocumentFragment();
          items.forEach((item) => {
            fragment.appendChild(createProductCard(item));
          });
          productsRow.appendChild(fragment);

          if (!res.checker || items.length === 0) {
            moreButton.style.display = "none";
          }
          counter += 1;
        } catch (err) {
          console.error("Ошибка загрузки продуктов:", err);
        } finally {
          isLoading = false;
          moreButton.disabled = false;
        }
      });
    },
  },
  product_detail: {
    init: function () {
      const props = document.querySelectorAll(".product__props");
      props.forEach((prop) => {
        const propsTitle = prop.querySelector(".product__props__title");
        if (!propsTitle) return;

        function toggleProp() {
          const isOpen = prop.classList.toggle("active");
          propsTitle.setAttribute("aria-expanded", String(isOpen));
        }

        propsTitle.addEventListener("click", toggleProp);
        propsTitle.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleProp();
          }
        });
      });
    },
  },
  projects: {
    init: function () {
      const body = document.querySelector("body");
      const filters = document.querySelector(".projects__filters");
      if (!filters) {
        return;
      }
      const projectsObjects = [];
      const projects = document.querySelectorAll("#projects-container .card");

      projects.forEach((project) => {
        const objects = (project.getAttribute("data-object-tags") || "").split(",").filter(Boolean);
        const industry = (project.getAttribute("data-industry-tags") || "").split(",").filter(Boolean);
        const products = (project.getAttribute("data-products") || "").split(",").filter(Boolean);

        projectsObjects.push({
          project,
          objects,
          industry,
          products,
        });
      });

      filters.addEventListener("click", (e) => {
        if (!e.target.closest(".projects__filters__area") || e.target.closest(".projects__filters__dropdown")) {
          return;
        }

        const target = e.target.closest(".projects__filters__area");
        target.classList.toggle("active");
      });

      filters.addEventListener("change", (e) => {
        if (!e.target.classList.contains("filter__item__checkbox")) {
          return;
        }
        checkFilters();
      });

      function checkFilters() {
        const selectedFilters = {
          object: [],
          industry: [],
          product: [],
        };

        filters.querySelectorAll(".filter__item__checkbox:checked").forEach((checkbox) => {
          const type = checkbox.dataset.filterType;
          const id = checkbox.dataset.filterId;
          if (selectedFilters[type]) {
            selectedFilters[type].push(id);
          }
        });

        projectsObjects.forEach(({ project, objects, industry, products }) => {
          const matchesObject =
            selectedFilters.object.length === 0 ||
            selectedFilters.object.some((tag) => objects.includes(tag));
          const matchesIndustry =
            selectedFilters.industry.length === 0 ||
            selectedFilters.industry.some((tag) => industry.includes(tag));
          const matchesProduct =
            selectedFilters.product.length === 0 ||
            selectedFilters.product.some((tag) => products.includes(tag));

          project.style.display = matchesObject && matchesIndustry && matchesProduct ? "" : "none";
        });
      }

      checkFilters();
      onReady(checkFilters);
      window.addEventListener("pageshow", checkFilters);

      body.addEventListener("click", (e) => {
        if (!e.target.closest(".filters__area")) {
          let filters = document.querySelectorAll(".filters__area.active");

          filters.forEach((filter) => {
            filter.classList.remove("active");
          });
        }
      });
    },
  },
  about: {
    init: function () {
      onReady(() => {
        const animateElems = document.querySelectorAll(".scroll_animate");
        if (animateElems.length > 0) {
          window.addEventListener("scroll", animateOnScroll);
          function animateOnScroll() {
            for (let index = 0; index < animateElems.length; index++) {
              const animateElem = animateElems[index];
              const animateElemHight = animateElem.offsetHeight;
              const animateElemPosY = getCoords(animateElem).top;
              const animateDelay = 10;
              const clientHeight = window.innerHeight;

              let animateElemPoint = clientHeight - animateElemHight / animateDelay;
              if (animateElemHight > clientHeight) animateElemPoint = clientHeight - clientHeight / animateDelay;

              if (scrollY > animateElemPosY - animateElemPoint) animateElem.classList.add("visible");
            }
          }

          animateOnScroll();

          function getCoords(elem) {
            let box = elem.getBoundingClientRect();

            return {
              top: box.top + window.pageYOffset,
              right: box.right + window.pageXOffset,
              bottom: box.bottom + window.pageYOffset,
              left: box.left + window.pageXOffset,
            };
          }
        }
      });
    },
  },
  news_detail: {
    init: function () {
      const copyButton = document.querySelector(".news-content__buttons .button");
      if (!copyButton) {
        return;
      }

      const label = copyButton.querySelector("span") || copyButton;
      let resetTimer = null;

      function setButtonLabel(iconClass, text) {
        label.replaceChildren();
        const icon = document.createElement("i");
        icon.className = iconClass;
        label.append(icon, document.createTextNode(" " + text));
      }

      function fallbackCopy(text) {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.top = "0";
        textarea.style.left = "0";
        textarea.style.opacity = "0";
        textarea.style.pointerEvents = "none";
        document.body.appendChild(textarea);
        try {
          textarea.focus({ preventScroll: true });
          textarea.select();
          textarea.setSelectionRange(0, text.length);
          if (!document.execCommand("copy")) {
            throw new Error("execCommand copy failed");
          }
        } finally {
          document.body.removeChild(textarea);
        }
      }

      async function copyText(text) {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          try {
            await navigator.clipboard.writeText(text);
            return;
          } catch (_) {
            // Fall back to execCommand when Clipboard API is blocked or unavailable.
          }
        }
        fallbackCopy(text);
      }

      copyButton.addEventListener("click", async () => {
        const currentUrl = window.location.href;
        try {
          await copyText(currentUrl);
          setButtonLabel("fa-solid fa-check", "Скопировано");
        } catch (err) {
          console.error("Ошибка копирования ссылки:", err);
          setButtonLabel("fa-solid fa-triangle-exclamation", "Не удалось скопировать");
        }

        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          setButtonLabel("fa-solid fa-share-nodes", "Поделиться");
        }, 2000);
      });
    },
  },
  news: {
    init: function () {
      const moreButton = document.querySelector(".news__button__more");
      const newsRow = document.querySelector(".news__row");
      if (!moreButton || !newsRow) {
        return;
      }

      let counter = 1;
      let isLoading = false;
      let prefetchedPage = null;

      async function getNews(page) {
        const res = await fetch(`ajax/${page}`, { method: "GET" });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      }

      function createNewsCard(item) {
        const card = document.createElement("div");
        card.className = "card";

        const previewLink = document.createElement("a");
        previewLink.href = item.detail_url || "#";
        previewLink.className = "card__prev";
        if (item.image_url) {
          const img = document.createElement("img");
          img.src = item.image_url;
          img.alt = item.name || "";
          img.className = "news-image";
          previewLink.appendChild(img);
        } else if (item.video_url) {
          const video = document.createElement("video");
          video.className = "news-image";
          video.muted = true;
          video.preload = "metadata";
          video.playsInline = true;
          const source = document.createElement("source");
          source.src = item.video_url;
          source.type = "video/mp4";
          video.appendChild(source);
          previewLink.appendChild(video);
        } else {
          const placeholder = document.createElement("p");
          placeholder.textContent = "Нет изображений";
          previewLink.appendChild(placeholder);
        }

        const content = document.createElement("div");
        content.className = "card__content";

        const timestamp = document.createElement("div");
        timestamp.className = "card__timestamp";
        timestamp.textContent = item.pub_date || "";

        const title = document.createElement("div");
        title.className = "card__title card__title_news";
        title.textContent = item.name || "";

        const desc = document.createElement("div");
        desc.className = "card__desc";
        desc.textContent = item.text || "";

        const button = document.createElement("a");
        button.href = item.detail_url || "#";
        button.className = "button button__accent__light card__button";
        const span = document.createElement("span");
        span.textContent = "Читать дальше";
        button.appendChild(span);

        content.append(timestamp, title, desc, button);
        card.append(previewLink, content);
        return card;
      }

      moreButton.style.display = "none";
      getNews(counter)
        .then((data) => {
          const items = Array.isArray(data.news) ? data.news : [];
          if (items.length > 0) {
            prefetchedPage = data;
            moreButton.style.display = "";
          }
        })
        .catch(() => {
          moreButton.style.display = "";
        });

      moreButton.addEventListener("click", async () => {
        if (isLoading) {
          return;
        }
        isLoading = true;
        moreButton.disabled = true;

        try {
          const res = prefetchedPage || (await getNews(counter));
          prefetchedPage = null;

          const items = Array.isArray(res.news) ? res.news : [];
          const fragment = document.createDocumentFragment();
          items.forEach((item) => {
            fragment.appendChild(createNewsCard(item));
          });
          newsRow.appendChild(fragment);

          if (!res.checker || items.length === 0) {
            moreButton.style.display = "none";
          }
          counter += 1;
        } catch (err) {
          console.error("Ошибка загрузки новостей:", err);
        } finally {
          isLoading = false;
          moreButton.disabled = false;
        }
      });
    },
  },
};

{
  UTIL = {
    fire: function (func, funcname, args) {
      var namespace = YourNamespace; // indicate your obj literal namespace here

      funcname = funcname === undefined ? "init" : funcname;
      if (func !== "" && namespace[func] && typeof namespace[func][funcname] == "function") {
        namespace[func][funcname](args);
      }
    },

    loadEvents: function () {
      const identificator = document.querySelector(".identificator");
      if (!identificator) return;

      UTIL.fire(identificator.dataset.page);
    },
  };

  UTIL.loadEvents();
}

{
  const burger = document.querySelector(".burger");
  const navbar = document.querySelector(".header__navbar");
  const logo = document.querySelector(".header__logo");

  if (burger && navbar && logo) {
    function setMenuOpen(isOpen) {
      burger.classList.toggle("active", isOpen);
      navbar.classList.toggle("active", isOpen);
      logo.classList.toggle("active", isOpen);
      burger.setAttribute("aria-expanded", String(isOpen));
      burger.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
      document.documentElement.classList.toggle("menu-open", isOpen);
    }

    burger.addEventListener("click", () => {
      setMenuOpen(!burger.classList.contains("active"));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && burger.classList.contains("active")) {
        setMenuOpen(false);
        burger.focus({ preventScroll: true });
      }
    });
  }
}


