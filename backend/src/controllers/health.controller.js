export const getHealth = (req, res) => {
  res.json({
    status: "OK",
    message: "Quiz API is running",
    timestamp: new Date().toISOString(),
  });
};