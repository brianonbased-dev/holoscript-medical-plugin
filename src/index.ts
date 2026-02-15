/**
 * @holoscript/medical-plugin
 * DICOM medical imaging and surgical simulation for HoloScript
 */

// ============================================================================
// DICOM Viewer (@dicom_viewer trait)
// ============================================================================

export interface DICOMViewerConfig {
  /** DICOM file path or URL */
  source: string;

  /** Viewer mode */
  mode: 'slice' | '3d_volume' | 'mpr' | 'vr';

  /** Window/Level presets for visualization */
  windowLevel?: {
    center: number;  // Window center (Hounsfield units)
    width: number;   // Window width
  };

  /** Slice navigation (for slice mode) */
  slice?: {
    axis: 'axial' | 'sagittal' | 'coronal';
    index: number;
    total: number;
  };

  /** Color map for visualization */
  colorMap?: 'grayscale' | 'bone' | 'hot' | 'cool' | 'pet';

  /** Annotations enabled */
  annotations?: boolean;

  /** VR interaction mode */
  interaction?: 'windowing' | 'slice_scroll' | 'rotation' | 'measurement';
}

// ============================================================================
// Surgical Planning (@surgical_plan trait)
// ============================================================================

export interface SurgicalPlanConfig {
  /** Patient anatomy (DICOM, OBJ, STL) */
  anatomy: string;

  /** Surgical procedure type */
  procedure: 'craniotomy' | 'arthroplasty' | 'tumor_resection' | 'orthopedic' | 'custom';

  /** Pre-operative planning tools */
  tools: {
    /** Measurement tools enabled */
    measure?: boolean;

    /** Virtual scalpel for cutting planes */
    cutting?: boolean;

    /** Implant positioning */
    implant?: {
      model: string;
      position: [number, number, number];
      rotation: [number, number, number];
    };

    /** Collision detection with critical structures */
    safetyMargin?: number;  // mm
  };

  /** Collaborative planning (multi-user) */
  collaborative?: boolean;

  /** Export plan to surgical navigation system */
  export?: {
    format: 'stealthstation' | 'brainlab' | 'dicom_sr' | 'json';
    path: string;
  };
}

// ============================================================================
// Anatomical Model (@anatomical_model trait)
// ============================================================================

export interface AnatomicalModelConfig {
  /** Anatomy type */
  anatomy: 'heart' | 'brain' | 'skeleton' | 'organs' | 'vascular' | 'nervous_system' | 'custom';

  /** Model detail level */
  detail: 'simplified' | 'standard' | 'high_detail' | 'scientific';

  /** Interactive labels */
  labels?: {
    enabled: boolean;
    language?: 'en' | 'es' | 'fr' | 'de' | 'ja';
    detail?: 'basic' | 'medical_terms' | 'full_description';
  };

  /** Layer visibility (for cross-section views) */
  layers?: {
    skin?: boolean;
    muscle?: boolean;
    bones?: boolean;
    organs?: boolean;
    vascular?: boolean;
    nervous?: boolean;
  };

  /** Animation support */
  animation?: {
    type: 'heartbeat' | 'breathing' | 'blood_flow' | 'muscle_contraction';
    speed: number;
  };

  /** Educational mode */
  educational?: {
    quiz?: boolean;
    highlights?: string[];  // Highlight specific structures
    voiceNarration?: boolean;
  };
}

// ============================================================================
// Medical Simulation (@medical_simulation trait)
// ============================================================================

export interface MedicalSimulationConfig {
  /** Simulation type */
  type: 'cpr' | 'intubation' | 'suturing' | 'iv_insertion' | 'laparoscopy' | 'custom';

  /** Haptic feedback */
  haptics?: {
    enabled: boolean;
    resistance?: number;  // 0-1
    vibration?: boolean;
  };

  /** Scoring/Assessment */
  assessment?: {
    enabled: boolean;
    criteria: string[];  // e.g., ["technique", "speed", "accuracy"]
    realtime_feedback?: boolean;
  };

  /** Patient vitals simulation */
  vitals?: {
    heartRate?: number;
    bloodPressure?: [number, number];  // systolic/diastolic
    oxygenSaturation?: number;
    respiration?: number;
  };

  /** Recording for playback */
  recording?: {
    enabled: boolean;
    path?: string;
  };
}

// ============================================================================
// Python Bridge Integration
// ============================================================================

export interface MedicalPythonBridge {
  /** Load DICOM file and return metadata */
  loadDICOM(filePath: string): Promise<DICOMMetadata>;

  /** Apply window/level to DICOM data */
  applyWindowLevel(config: { center: number; width: number }): Promise<Uint8Array>;

  /** Extract 3D volume from DICOM series */
  extract3DVolume(seriesPath: string): Promise<Volume3D>;

  /** Convert DICOM to mesh (for surgical planning) */
  dicomToMesh(config: { threshold: number; smoothing?: boolean }): Promise<MeshData>;
}

export interface DICOMMetadata {
  patientName?: string;
  patientID?: string;
  studyDate?: string;
  modality: string;  // CT, MRI, PET, etc.
  sliceThickness: number;
  pixelSpacing: [number, number];
  rows: number;
  columns: number;
  numberOfFrames?: number;
  windowCenter?: number;
  windowWidth?: number;
}

export interface Volume3D {
  data: Uint16Array;
  dimensions: [number, number, number];
  spacing: [number, number, number];
  origin: [number, number, number];
}

export interface MeshData {
  vertices: Float32Array;
  faces: Uint32Array;
  normals?: Float32Array;
}

// ============================================================================
// Exports
// ============================================================================

export {
  DICOMViewerConfig,
  SurgicalPlanConfig,
  AnatomicalModelConfig,
  MedicalSimulationConfig,
  MedicalPythonBridge,
};
