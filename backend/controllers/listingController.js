const Listing = require('../models/Listing');

// @desc    Get all listings (with search, filter, pagination)
// @route   GET /api/listings
// @access  Public
const getListings = async (req, res) => {
  try {
    const pageSize = 10;
    const page = Number(req.query.pageNumber) || 1;

    const keyword = req.query.keyword
      ? {
          title: {
            $regex: req.query.keyword,
            $options: 'i',
          },
        }
      : {};

    const category = req.query.category ? { category: req.query.category } : {};
    const condition = req.query.condition ? { condition: req.query.condition } : {};
    
    // Price filter
    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : 0;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : Number.MAX_SAFE_INTEGER;
    const priceFilter = { price: { $gte: minPrice, $lte: maxPrice } };

    const filter = { ...keyword, ...category, ...condition, ...priceFilter, status: 'Active' };

    const count = await Listing.countDocuments(filter);
    const listings = await Listing.find(filter)
      .populate('seller', 'name campus rating')
      .limit(pageSize)
      .skip(pageSize * (page - 1))
      .sort({ createdAt: -1 });

    res.json({ listings, page, pages: Math.ceil(count / pageSize), count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single listing
// @route   GET /api/listings/:id
// @access  Public
const getListingById = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate('seller', 'name campus rating numReviews');
    
    if (listing) {
      res.json(listing);
    } else {
      res.status(404).json({ message: 'Listing not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new listing
// @route   POST /api/listings
// @access  Private
const createListing = async (req, res) => {
  try {
    const { title, description, price, category, condition } = req.body;
    
    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map(file => `/uploads/${file.filename}`);
    }

    const listing = new Listing({
      title,
      description,
      price,
      category,
      condition,
      images,
      seller: req.user._id
    });

    const createdListing = await listing.save();
    res.status(201).json(createdListing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a listing
// @route   PUT /api/listings/:id
// @access  Private
const updateListing = async (req, res) => {
  try {
    const { title, description, price, category, condition, status } = req.body;

    const listing = await Listing.findById(req.params.id);

    if (listing) {
      // Check if user is the seller
      if (listing.seller.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: 'Not authorized to update this listing' });
      }

      listing.title = title || listing.title;
      listing.description = description || listing.description;
      listing.price = price || listing.price;
      listing.category = category || listing.category;
      listing.condition = condition || listing.condition;
      listing.status = status || listing.status;

      // Handle new images if provided (for simplicity, we might just append or replace)
      if (req.files && req.files.length > 0) {
        const newImages = req.files.map(file => `/uploads/${file.filename}`);
        listing.images = [...listing.images, ...newImages];
      }

      const updatedListing = await listing.save();
      res.json(updatedListing);
    } else {
      res.status(404).json({ message: 'Listing not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a listing
// @route   DELETE /api/listings/:id
// @access  Private
const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (listing) {
      if (listing.seller.toString() !== req.user._id.toString()) {
        return res.status(401).json({ message: 'Not authorized to delete this listing' });
      }
      
      await listing.deleteOne();
      res.json({ message: 'Listing removed' });
    } else {
      res.status(404).json({ message: 'Listing not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's own listings
// @route   GET /api/listings/my/listings
// @access  Private
const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({ seller: req.user._id }).sort({ createdAt: -1 });
    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
  getMyListings
};
