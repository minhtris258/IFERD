export function validate(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    if (!parsed.success) {
      return res.status(400).json({
        message: 'Dữ liệu đầu vào không hợp lệ',
        errors: parsed.error.flatten().fieldErrors,
      });
    }
    req.validated = parsed.data;
    return next();
  };
}