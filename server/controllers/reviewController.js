import Review from '../models/Review.js';

// GET /api/reviews
export const getReviews = async (req, res, next) => {
  try {
    const filter = req.query.all === 'true' && req.user?.role === 'admin' ? {} : { isApproved: true };
    const reviews = await Review.find(filter)
      .populate('userId', 'name avatar businessName')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, reviews });
  } catch (error) {
    next(error);
  }
};

// POST /api/reviews (Authenticated User)
export const createReview = async (req, res, next) => {
  try {
    const { rating, comment, businessName } = req.body;
    const review = await Review.create({
      userId: req.user._id,
      rating,
      comment,
      businessName: businessName || req.user.businessName || '',
      isApproved: req.user.role === 'admin',
    });
    res.status(201).json({
      success: true,
      message: 'Review submitted! It will appear on the site once approved.',
      review,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/reviews/:id (Admin)
export const updateReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { isApproved: req.body.isApproved, adminReply: req.body.adminReply },
      { new: true }
    );
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    res.status(200).json({ success: true, message: 'Review updated', review });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/reviews/:id (Admin)
export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }
    res.status(200).json({ success: true, message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
};
