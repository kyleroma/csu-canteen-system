const db = require("../models");
const { Vendor } = db;

async function getMyVendor(userId) {
  const vendor = await Vendor.findOne({ where: { user_id: userId } });
  if (!vendor) {
    const err = new Error("No stall is linked to this account.");
    err.code = "NO_VENDOR";
    throw err;
  }
  return vendor;
}

exports.getMyStall = async (req, res) => {
  try {
    const vendor = await getMyVendor(req.user.user_id);
    return res.json({
      stall: {
        vendor_id: vendor.vendor_id,
        stall_name: vendor.stall_name,
        location: vendor.location,
        is_open: vendor.is_open,
        is_verified: vendor.is_verified,
      },
    });
  } catch (err) {
    if (err.code === "NO_VENDOR")
      return res.status(404).json({ message: err.message });
    console.error(err);
    return res.status(500).json({ message: "Could not load your stall." });
  }
};

exports.setMyStallStatus = async (req, res) => {
  try {
    const { is_open } = req.body;
    if (typeof is_open !== "boolean") {
      return res
        .status(400)
        .json({ message: "is_open must be true or false." });
    }

    const vendor = await getMyVendor(req.user.user_id);
    vendor.is_open = is_open;
    await vendor.save();

    return res.json({
      message: `${vendor.stall_name} is now ${vendor.is_open ? "OPEN" : "CLOSED"}.`,
      stall: { vendor_id: vendor.vendor_id, is_open: vendor.is_open },
    });
  } catch (err) {
    if (err.code === "NO_VENDOR")
      return res.status(404).json({ message: err.message });
    console.error(err);
    return res.status(500).json({ message: "Could not update your stall." });
  }
};
