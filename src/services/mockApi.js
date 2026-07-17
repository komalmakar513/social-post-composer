export const saveDraftApi = (draft) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const success = Math.random() > 0.3;

      if (success) {
        resolve({
          success: true,
          message: "Draft saved successfully",
          data: draft,
        });
      } else {
        reject({
          success: false,
          message: "Server Error",
        });
      }
    }, 2000);
  });
};