export const ok = (res, data, message = "Success") =>
  res.status(200).json({ success: true, message, data });

export const created = (res, data, message = "Created") =>
  res.status(201).json({ success: true, message, data });

export const fail = (res, status, message, error = null) =>
  res.status(status).json({ success: false, message, error });

export const sendResponse = (res, status, data, success = true) => {
  if (success) {
    return res.status(status).json({ success: true, data });
  } else {
    return res.status(status).json({ success: false, ...data });
  }
};
