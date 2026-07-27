const cleanupContainer = async (container) => {
  try {
    await container.remove({
      force: true,
    });
  } catch (err) {}
};

module.exports = cleanupContainer;