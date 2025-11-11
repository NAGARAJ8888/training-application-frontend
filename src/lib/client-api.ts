// API Base URL - update this to match your backend URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// Types based on the backend DTOs
export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role?: string;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role?: string;
}

// Video Types
export interface Video {
  id: string;
  title: string;
  duration: string;
  type: 'module' | 'basic';
  moduleId?: string;
  moduleName?: string;
  fileUrl: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateVideoDto {
  title: string;
  duration: string;
  type: 'module' | 'basic';
  moduleId?: string;
  moduleName?: string;
}

export interface UpdateVideoDto {
  title?: string;
  duration?: string;
  type?: 'module' | 'basic';
  moduleId?: string;
  moduleName?: string;
}

// PPT Types
export interface PPT {
  id: string;
  title: string;
  slides: number;
  moduleId: string;
  moduleName?: string;
  fileUrl: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePPTDto {
  title: string;
  slides: number;
  moduleId: string;
  moduleName?: string;
}

export interface UpdatePPTDto {
  title?: string;
  slides?: number;
  moduleId?: string;
  moduleName?: string;
}

// Helper function to get auth token from localStorage
const getAuthToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('access_token');
  }
  return null;
};

// Helper function to save auth token to localStorage
export const saveAuthToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('access_token', token);
  }
};

// Helper function to remove auth token from localStorage
export const removeAuthToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('access_token');
  }
};

// Register a new user
export const register = async (registerDto: RegisterDto): Promise<AuthResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(registerDto),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Registration failed' }));
    throw new Error(error.message || 'Registration failed');
  }

  const data = await response.json();
  
  // Save token if returned
  if (data.access_token) {
    saveAuthToken(data.access_token);
  }
  
  return data;
};

// Login user
export const login = async (loginDto: LoginDto): Promise<AuthResponse> => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(loginDto),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Login failed' }));
    throw new Error(error.message || 'Login failed');
  }

  const data = await response.json();
  
  // Save token
  if (data.access_token) {
    saveAuthToken(data.access_token);
  }
  
  return data;
};

// Get user profile (requires authentication)
export const getProfile = async (): Promise<UserProfile> => {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch(`${API_BASE_URL}/auth/profile`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      removeAuthToken();
      throw new Error('Unauthorized - please login again');
    }
    const error = await response.json().catch(() => ({ message: 'Failed to fetch profile' }));
    throw new Error(error.message || 'Failed to fetch profile');
  }

  return response.json();
};

// Logout helper
export const logout = (): void => {
  removeAuthToken();
};

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  return !!getAuthToken();
};

// ============= VIDEO API FUNCTIONS =============

// Upload a new video (admin only)
export const uploadVideo = async (file: File, createVideoDto: CreateVideoDto): Promise<Video> => {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('title', createVideoDto.title);
  formData.append('duration', createVideoDto.duration);
  formData.append('type', createVideoDto.type);
  if (createVideoDto.moduleId) {
    formData.append('moduleId', createVideoDto.moduleId);
  }
  if (createVideoDto.moduleName) {
    formData.append('moduleName', createVideoDto.moduleName);
  }

  const response = await fetch(`${API_BASE_URL}/videos/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    if (response.status === 401) {
      removeAuthToken();
      throw new Error('Unauthorized - please login again');
    }
    if (response.status === 403) {
      throw new Error('Forbidden - admin access required');
    }
    const error = await response.json().catch(() => ({ message: 'Failed to upload video' }));
    throw new Error(error.message || 'Failed to upload video');
  }

  return response.json();
};

// Get all videos with optional filters
export const getVideos = async (params?: { type?: 'module' | 'basic'; moduleId?: string }): Promise<Video[]> => {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const queryParams = new URLSearchParams();
  if (params?.type) queryParams.append('type', params.type);
  if (params?.moduleId) queryParams.append('moduleId', params.moduleId);

  const url = `${API_BASE_URL}/videos${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      removeAuthToken();
      throw new Error('Unauthorized - please login again');
    }
    const error = await response.json().catch(() => ({ message: 'Failed to fetch videos' }));
    throw new Error(error.message || 'Failed to fetch videos');
  }

  return response.json();
};

// Get a single video by ID
export const getVideo = async (id: string): Promise<Video> => {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch(`${API_BASE_URL}/videos/${id}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      removeAuthToken();
      throw new Error('Unauthorized - please login again');
    }
    if (response.status === 404) {
      throw new Error('Video not found');
    }
    const error = await response.json().catch(() => ({ message: 'Failed to fetch video' }));
    throw new Error(error.message || 'Failed to fetch video');
  }

  return response.json();
};

// Get video stream URL with authentication token
export const getVideoStreamUrl = (id: string): string => {
  const token = getAuthToken();
  if (!token) {
    throw new Error('No authentication token found');
  }
  // Include token as query parameter for video element compatibility
  return `${API_BASE_URL}/videos/${id}/stream?token=${token}`;
};

// Update a video (admin only)
export const updateVideo = async (id: string, updateVideoDto: UpdateVideoDto, file?: File): Promise<Video> => {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  let body: any;
  let headers: any = {
    'Authorization': `Bearer ${token}`,
  };

  if (file) {
    // If file is provided, use FormData
    const formData = new FormData();
    formData.append('file', file);
    if (updateVideoDto.title) formData.append('title', updateVideoDto.title);
    if (updateVideoDto.duration) formData.append('duration', updateVideoDto.duration);
    if (updateVideoDto.type) formData.append('type', updateVideoDto.type);
    if (updateVideoDto.moduleId) formData.append('moduleId', updateVideoDto.moduleId);
    if (updateVideoDto.moduleName) formData.append('moduleName', updateVideoDto.moduleName);
    body = formData;
  } else {
    // If no file, use JSON
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(updateVideoDto);
  }

  const response = await fetch(`${API_BASE_URL}/videos/${id}`, {
    method: 'PATCH',
    headers,
    body,
  });

  if (!response.ok) {
    if (response.status === 401) {
      removeAuthToken();
      throw new Error('Unauthorized - please login again');
    }
    if (response.status === 403) {
      throw new Error('Forbidden - admin access required');
    }
    if (response.status === 404) {
      throw new Error('Video not found');
    }
    const error = await response.json().catch(() => ({ message: 'Failed to update video' }));
    throw new Error(error.message || 'Failed to update video');
  }

  return response.json();
};

// Delete a video (admin only)
export const deleteVideo = async (id: string): Promise<void> => {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch(`${API_BASE_URL}/videos/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      removeAuthToken();
      throw new Error('Unauthorized - please login again');
    }
    if (response.status === 403) {
      throw new Error('Forbidden - admin access required');
    }
    if (response.status === 404) {
      throw new Error('Video not found');
    }
    const error = await response.json().catch(() => ({ message: 'Failed to delete video' }));
    throw new Error(error.message || 'Failed to delete video');
  }
};

// ============= PPT API FUNCTIONS =============

// Upload a new PPT (admin only)
export const uploadPPT = async (file: File, createPPTDto: CreatePPTDto): Promise<PPT> => {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('title', createPPTDto.title);
  formData.append('slides', createPPTDto.slides.toString());
  formData.append('moduleId', createPPTDto.moduleId);
  if (createPPTDto.moduleName) {
    formData.append('moduleName', createPPTDto.moduleName);
  }

  const response = await fetch(`${API_BASE_URL}/ppts/upload`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData,
  });

  if (!response.ok) {
    if (response.status === 401) {
      removeAuthToken();
      throw new Error('Unauthorized - please login again');
    }
    if (response.status === 403) {
      throw new Error('Forbidden - admin access required');
    }
    const error = await response.json().catch(() => ({ message: 'Failed to upload PPT' }));
    throw new Error(error.message || 'Failed to upload PPT');
  }

  return response.json();
};

// Get all PPTs with optional moduleId filter
export const getPPTs = async (moduleId?: string): Promise<PPT[]> => {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const url = moduleId 
    ? `${API_BASE_URL}/ppts?moduleId=${moduleId}`
    : `${API_BASE_URL}/ppts`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      removeAuthToken();
      throw new Error('Unauthorized - please login again');
    }
    const error = await response.json().catch(() => ({ message: 'Failed to fetch PPTs' }));
    throw new Error(error.message || 'Failed to fetch PPTs');
  }

  return response.json();
};

// Get a single PPT by ID
export const getPPT = async (id: string): Promise<PPT> => {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch(`${API_BASE_URL}/ppts/${id}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      removeAuthToken();
      throw new Error('Unauthorized - please login again');
    }
    if (response.status === 404) {
      throw new Error('PPT not found');
    }
    const error = await response.json().catch(() => ({ message: 'Failed to fetch PPT' }));
    throw new Error(error.message || 'Failed to fetch PPT');
  }

  return response.json();
};

// Get PPT download URL with authentication token
export const getPPTDownloadUrl = (id: string): string => {
  const token = getAuthToken();
  if (!token) {
    throw new Error('No authentication token found');
  }
  // Include token as query parameter for download compatibility
  return `${API_BASE_URL}/ppts/${id}/download?token=${token}`;
};

// Update a PPT (admin only)
export const updatePPT = async (id: string, updatePPTDto: UpdatePPTDto, file?: File): Promise<PPT> => {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  let body: any;
  let headers: any = {
    'Authorization': `Bearer ${token}`,
  };

  if (file) {
    // If file is provided, use FormData
    const formData = new FormData();
    formData.append('file', file);
    if (updatePPTDto.title) formData.append('title', updatePPTDto.title);
    if (updatePPTDto.slides !== undefined) formData.append('slides', updatePPTDto.slides.toString());
    if (updatePPTDto.moduleId) formData.append('moduleId', updatePPTDto.moduleId);
    if (updatePPTDto.moduleName) formData.append('moduleName', updatePPTDto.moduleName);
    body = formData;
  } else {
    // If no file, use JSON
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(updatePPTDto);
  }

  const response = await fetch(`${API_BASE_URL}/ppts/${id}`, {
    method: 'PATCH',
    headers,
    body,
  });

  if (!response.ok) {
    if (response.status === 401) {
      removeAuthToken();
      throw new Error('Unauthorized - please login again');
    }
    if (response.status === 403) {
      throw new Error('Forbidden - admin access required');
    }
    if (response.status === 404) {
      throw new Error('PPT not found');
    }
    const error = await response.json().catch(() => ({ message: 'Failed to update PPT' }));
    throw new Error(error.message || 'Failed to update PPT');
  }

  return response.json();
};

// Delete a PPT (admin only)
export const deletePPT = async (id: string): Promise<void> => {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const response = await fetch(`${API_BASE_URL}/ppts/${id}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      removeAuthToken();
      throw new Error('Unauthorized - please login again');
    }
    if (response.status === 403) {
      throw new Error('Forbidden - admin access required');
    }
    if (response.status === 404) {
      throw new Error('PPT not found');
    }
    const error = await response.json().catch(() => ({ message: 'Failed to delete PPT' }));
    throw new Error(error.message || 'Failed to delete PPT');
  }
};