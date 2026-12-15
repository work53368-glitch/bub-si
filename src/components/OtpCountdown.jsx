import React, { useEffect, useState } from "react";

const OtpCountdown = ({ initialSeconds = 60, resetTrigger = 0 }) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
  }, [initialSeconds, resetTrigger]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return (
    <p
      dir="ltr"
      className="text-white text-sm sm:text-base font-bold tracking-wider text-center select-none"
    >
      {minutes}:{seconds}
    </p>
  );
};

export default OtpCountdown;
