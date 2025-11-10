const OperatingRoom = require('../models/OperatingRoom');

exports.listRooms = async (req, res) => {
  try {
    const rooms = await OperatingRoom.find();
    res.render('OperatingRoom/index', {
      title: 'Operating Rooms',
      page: 'rooms',
      rooms
    });
  } catch (err) {
    req.flash('error', 'Failed to load operating rooms');
    res.redirect('/');
  }
};

exports.createRoom = async (req, res) => {
  try {
    // Auto-generate room number incrementally
    const lastRoom = await OperatingRoom.findOne({}).sort({ roomNumber: -1 });
    let nextRoomNumber = 1;
    
    if (lastRoom && lastRoom.roomNumber) {
      const lastNum = parseInt(lastRoom.roomNumber);
      if (!isNaN(lastNum)) {
        nextRoomNumber = lastNum + 1;
      }
    }
    
    await OperatingRoom.create({
      roomNumber: nextRoomNumber.toString(),
      name: req.body.name,
      location: {
        building: req.body.building,
        floor: req.body.floor,
        wing: req.body.wing
      },
      type: req.body.type,
      status: req.body.status || 'available',
      capacity: {
        maxStaff: req.body.maxStaff || 8,
        hasLaminarFlow: req.body.hasLaminarFlow === 'on',
        hasXray: req.body.hasXray === 'on',
        hasCT: req.body.hasCT === 'on',
        hasMRI: req.body.hasMRI === 'on'
      },
      costs: {
        hourlyRate: req.body.hourlyRate,
        setupFee: req.body.setupFee || 0,
        cleaningFee: req.body.cleaningFee || 0,
        weekendSurcharge: req.body.weekendSurcharge || 0,
        nightSurcharge: req.body.nightSurcharge || 0,
        emergencySurcharge: req.body.emergencySurcharge || 0
      }
    });
    req.flash('success', 'Operating room added successfully!');
  } catch (err) {
    req.flash('error', 'Failed to add operating room: ' + err.message);
  }
  res.redirect('/rooms');
};

exports.editRoom = async (req, res) => {
  try {
    if (!req.body.id || req.body.id.trim() === '') {
      req.flash('error', 'Invalid room ID');
      return res.redirect('/rooms');
    }

    await OperatingRoom.findByIdAndUpdate(req.body.id, {
      roomNumber: req.body.roomNumber,
      name: req.body.name,
      'location.building': req.body.building,
      'location.floor': req.body.floor,
      'location.wing': req.body.wing,
      type: req.body.type,
      status: req.body.status,
      'capacity.maxStaff': req.body.maxStaff,
      'capacity.hasLaminarFlow': req.body.hasLaminarFlow === 'on',
      'capacity.hasXray': req.body.hasXray === 'on',
      'capacity.hasCT': req.body.hasCT === 'on',
      'capacity.hasMRI': req.body.hasMRI === 'on',
      'costs.hourlyRate': req.body.hourlyRate,
      'costs.setupFee': req.body.setupFee || 0,
      'costs.cleaningFee': req.body.cleaningFee || 0,
      'costs.weekendSurcharge': req.body.weekendSurcharge || 0,
      'costs.nightSurcharge': req.body.nightSurcharge || 0,
      'costs.emergencySurcharge': req.body.emergencySurcharge || 0
    });
    req.flash('success', 'Operating room updated successfully!');
  } catch (err) {
    req.flash('error', 'Failed to update operating room: ' + err.message);
  }
  res.redirect('/rooms');
};

exports.deleteRoom = async (req, res) => {
  try {
    if (!req.body.id || req.body.id.trim() === '') {
      req.flash('error', 'Invalid room ID');
      return res.redirect('/rooms');
    }

    await OperatingRoom.findByIdAndDelete(req.body.id);
    req.flash('success', 'Operating room deleted successfully!');
  } catch (err) {
    req.flash('error', 'Failed to delete operating room: ' + err.message);
  }
  res.redirect('/rooms');
};
