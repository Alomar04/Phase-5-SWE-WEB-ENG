export function publicDocument(_doc, ret) {
  ret.id = ret._id;
  delete ret._id;
  delete ret.__v;
  delete ret.passwordHash;
  return ret;
}
