const Inquiry = require('../models/Inquiry');
const Listing = require('../models/Listing');

// @desc    Create new inquiry/offer
// @route   POST /api/inquiries
// @access  Private
const createInquiry = async (req, res) => {
  try {
    const { listingId, message, offerAmount } = req.body;

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }

    // Prevent seller from inquiring their own listing
    if (listing.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot inquire about your own listing' });
    }

    const inquiry = new Inquiry({
      listing: listingId,
      sender: req.user._id,
      receiver: listing.seller,
      message,
      offerAmount
    });

    const createdInquiry = await inquiry.save();
    res.status(201).json(createdInquiry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's inquiries (sent and received)
// @route   GET /api/inquiries
// @access  Private
const getInquiries = async (req, res) => {
  try {
    // Get inquiries where user is sender or receiver
    const inquiries = await Inquiry.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }]
    })
    .populate('listing', 'title price images status')
    .populate('sender', 'name campus')
    .populate('receiver', 'name campus')
    .sort({ createdAt: -1 });

    res.json(inquiries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update inquiry status
// @route   PUT /api/inquiries/:id/status
// @access  Private
const updateInquiryStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }

    // Only receiver (seller) can update status to Accepted/Rejected
    if (inquiry.receiver.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to update this inquiry' });
    }

    inquiry.status = status;
    const updatedInquiry = await inquiry.save();
    res.json(updatedInquiry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createInquiry,
  getInquiries,
  updateInquiryStatus
};
