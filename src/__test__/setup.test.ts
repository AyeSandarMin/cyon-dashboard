describe("Jest Setup", () => {
  it("should be configured correctly", () => {
    expect(true).toBe(true);
  });

  it("should have jest-dom matchers available", () => {
    const element = document.createElement("div");
    element.textContent = "Hello World";
    document.body.appendChild(element);

    expect(element).toBeInTheDocument();
    expect(element).toHaveTextContent("Hello World");
  });
});
