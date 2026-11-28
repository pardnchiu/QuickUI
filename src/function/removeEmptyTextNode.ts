function removeEmptyTextNode(element: Element) {
  return Array.from(element.childNodes).filter(
    (e) =>
      e.nodeType === Node.ELEMENT_NODE ||
      (e.nodeType === Node.TEXT_NODE && e.textContent && e.textContent.trim().length > 0),
  );
}
