export function renderErrorBanner(dom, message) {
  dom.appError.textContent = message || "";
  dom.appError.classList.toggle("app-error-visible", Boolean(message));
}
