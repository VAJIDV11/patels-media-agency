import Service from '../models/Service.js';

// GET /api/services
export const getServices = async (req, res, next) => {
  try {
    const filter = req.query.all === 'true' && req.user?.role === 'admin' ? {} : { isActive: true };
    const services = await Service.find(filter).sort({ order: 1, createdAt: 1 });
    res.status(200).json({ success: true, services });
  } catch (error) {
    next(error);
  }
};

// POST /api/services (Admin)
export const createService = async (req, res, next) => {
  try {
    const service = await Service.create(req.body);
    res.status(201).json({ success: true, message: 'Service created', service });
  } catch (error) {
    next(error);
  }
};

// PUT /api/services/:id (Admin)
export const updateService = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.status(200).json({ success: true, message: 'Service updated', service });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/services/:id (Admin)
export const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.status(200).json({ success: true, message: 'Service deleted' });
  } catch (error) {
    next(error);
  }
};
