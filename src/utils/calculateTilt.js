export const calculateTilt = (e, element) => {
  const rect = element.getBoundingClientRect();
  const x = e.clientX - rect.left; // x position within the element.
  const y = e.clientY - rect.top; // y position within the element.

  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  const tiltX = (y - centerY) / centerY; // -1 to 1 based on Y position
  const tiltY = (x - centerX) / centerX; // -1 to 1 based on X position

  const maxTilt = 8; // Max rotation degrees (adjust for stronger/weaker effect)

  const rotateX = tiltX * maxTilt * -1; // Negative to tilt up when mouse is at top
  const rotateY = tiltY * maxTilt;

  // You can also add a slight translation for a "pop" effect
  const translateY = Math.abs(tiltX) * 5; // Move up slightly when tilted
  const translateX = Math.abs(tiltY) * 5; // Move sideways slightly

  return { rotateX, rotateY, translateY, translateX };
};
