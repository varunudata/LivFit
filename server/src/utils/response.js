export function sendSuccess(res, statusCode, data, message = undefined) {
  const body = { status: "success" };

  if (message !== undefined) {
    body.message = message;
  }

  if (data !== undefined) {
    body.data = data;
  }

  res.status(statusCode).json(body);
}
