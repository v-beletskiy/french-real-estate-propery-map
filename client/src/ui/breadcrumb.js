export function bindBreadcrumb(dom, handlers) {
  dom.breadcrumbItem1.addEventListener("click", () => {
    handlers.onBreadcrumbLevelOne();
  });

  dom.breadcrumbHome.addEventListener("click", () => {
    handlers.onBreadcrumbHome();
  });
}

export function renderBreadcrumb(dom, state) {
  const elements = [
    dom.breadcrumbSep1,
    dom.breadcrumbItem1,
    dom.breadcrumbSep2,
    dom.breadcrumbItem2,
    dom.breadcrumbSep3,
    dom.breadcrumbItem3,
  ];

  dom.breadcrumbHome.classList.remove("breadcrumb-home-active");
  dom.breadcrumbHome.disabled = true;

  elements.forEach((element) => {
    element.classList.add("breadcrumb-hidden");
    element.classList.remove("breadcrumb-item-active", "breadcrumb-item-last");
  });

  if (state.selection.view === "regions") {
    return;
  }

  dom.breadcrumbHome.classList.add("breadcrumb-home-active");
  dom.breadcrumbHome.disabled = false;
  dom.breadcrumbSep1.classList.remove("breadcrumb-hidden");
  dom.breadcrumbItem1.textContent = state.selection.regionName || "";
  dom.breadcrumbItem1.classList.remove("breadcrumb-hidden");

  if (state.selection.view === "departments") {
    dom.breadcrumbItem1.classList.add("breadcrumb-item-last");
    return;
  }

  dom.breadcrumbSep2.classList.remove("breadcrumb-hidden");
  dom.breadcrumbItem2.textContent = state.selection.departmentName || "";
  dom.breadcrumbItem2.classList.remove("breadcrumb-hidden");
  dom.breadcrumbItem1.classList.add("breadcrumb-item-active");

  if (state.selection.zipcodeName) {
    dom.breadcrumbSep3.classList.remove("breadcrumb-hidden");
    dom.breadcrumbItem3.textContent = state.selection.zipcodeName;
    dom.breadcrumbItem3.classList.remove("breadcrumb-hidden");
    dom.breadcrumbItem3.classList.add("breadcrumb-item-last");
    return;
  }

  dom.breadcrumbItem2.classList.add("breadcrumb-item-last");
}
