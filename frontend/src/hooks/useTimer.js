import { useEffect } from "react";

export function useTimer({ isActive, timeLeft, setTimeLeft, onFinish }) {
  useEffect(() => {
    if (!isActive || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          onFinish?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive, timeLeft, setTimeLeft, onFinish]);
}