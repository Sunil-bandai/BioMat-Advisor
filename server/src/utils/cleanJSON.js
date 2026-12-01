// Makes API output match the contract: "id" instead of "_id", no "__v"
export const cleanJSON = {
  versionKey: false,
  transform(doc, ret) {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  },
};
