import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// @desc    Get all practice videos
// @route   GET /api/teacher/practice-videos
// @access  Private (Teacher only
export const getPracticeVideos = async (req, res) => {
  try {
    const { departmentId, semesterId } = req.query;
    
    const where = {};
    
    if (departmentId) {
      where.departmentId = parseInt(departmentId);
    }
    
    if (semesterId) {
      where.semesterId = parseInt(semesterId);
    }
    
    const videos = await prisma.practiceVideo.findMany({
      where,
      include: {
        department: true,
        semester: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    
    res.json(videos);
  } catch (error) {
    console.error('Error fetching practice videos:', error);
    res.status(500).json({ message: 'Failed to fetch practice videos' });
  }
};

// @desc    Create a new practice video
// @route   POST /api/teacher/practice-videos
// @access  Private (Teacher only)
export const createPracticeVideo = async (req, res) => {
  try {
    const { title, subject, videoUrl, duration, departmentId, semesterId } = req.body;
    
    // Validate required fields
    if (!title || !subject || !duration || !departmentId || !semesterId || !videoUrl) {
      return res.status(400).json({ 
        message: 'Title, subject, duration, department, semester, and video URL are required' 
      });
    }
    
    // Create the video
    const video = await prisma.practiceVideo.create({
      data: {
        title: title.toString(),
        subject: subject.toString(),
        videoUrl: videoUrl.toString(),
        duration: parseFloat(duration), // Changed to float to handle decimal hours
        departmentId: parseInt(departmentId, 10),
        semesterId: parseInt(semesterId, 10),
        teacherId: req.user.id,
      },
      include: {
        department: true,
        semester: true,
      },
    });
    
    res.status(201).json(video);
  } catch (error) {
    console.error('Error creating practice video:', error);
    res.status(500).json({ 
      message: error.message || 'Failed to create practice video',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete a practice video
// @route   DELETE /api/teacher/practice-videos/:id
// @access  Private (Teacher only)
export const deletePracticeVideo = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if video exists and belongs to the teacher
    const video = await prisma.practiceVideo.findUnique({
      where: { id: parseInt(id) },
    });
    
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }
    
    if (video.teacherId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this video' });
    }
    
    // Delete the video
    await prisma.practiceVideo.delete({
      where: { id: parseInt(id) },
    });
    
    res.json({ message: 'Video deleted successfully' });
  } catch (error) {
    console.error('Error deleting practice video:', error);
    res.status(500).json({ message: 'Failed to delete practice video' });
  }
};
