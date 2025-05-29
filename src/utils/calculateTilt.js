export const calculateTilt = (e, element) => {
  const rect = element.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  const tiltX = (y - centerY) / centerY;
  const tiltY = (x - centerX) / centerX;
  const maxTilt = 8;

  const rotateX = tiltX * maxTilt * -1;
  const rotateY = tiltY * maxTilt;

  const translateY = Math.abs(tiltX) * 5;
  const translateX = Math.abs(tiltY) * 5;

  return { rotateX, rotateY, translateY, translateX };
};
