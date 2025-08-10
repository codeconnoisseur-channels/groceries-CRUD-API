const fs = require("fs");

const writeFile = (data) => {
  return new Promise((resolve, reject) => {
    fs.writeFile(
      "./db/groceryDB.json",
      JSON.stringify(data, null, 2),
      "utf-8",
      (err) => {
        if (err) {
          reject(err);
        } else {
          resolve("File written successfully");
        }
      }
    );
  });
};

module.exports = writeFile;
