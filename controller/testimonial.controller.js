import testimonialModel from "../models/testimonial.schema.js";

export const createTestimonial = async (req, res) => {
  try {
    const { name, title, quote, rating, image } = req.body;
    const imageUrl =
      image?.trim() ||
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80";

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "You must be logged in to submit a testimonial.",
      });
    }

    if (!name || !quote) {
      return res.status(400).json({
        success: false,
        message: "Please include your name and your testimonial.",
      });
    }

    const newTestimonial = await testimonialModel.create({
      name,
      title,
      quote,
      image: imageUrl,
      rating: rating ? Number(rating) : 5,
      userId: req.user._id,
      userEmail: req.user.email,
    });

    res.status(201).json({
      success: true,
      message: "Testimonial submitted successfully.",
      testimonial: newTestimonial,
    });
  } catch (error) {
    console.log("CREATE TESTIMONIAL ERROR:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

export const getTestimonials = async (req, res) => {
  try {
    const testimonials = await testimonialModel.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      testimonials,
    });
  } catch (error) {
    console.log("GET TESTIMONIALS ERROR:", error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

export const deleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await testimonialModel.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: "Not found." });
    res.status(200).json({ success: true, message: "Deleted." });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
