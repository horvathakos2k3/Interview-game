export const mockAuth = (req, res, next) => {
  req.user = {
    id: "00000000-0000-0000-0000-000000000001",
    email: "demo@example.com",
    displayName: "John Doe",
  };

  next();
};