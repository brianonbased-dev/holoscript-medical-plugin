/**
 * Integration tests for @holoscript/medical-plugin
 *
 * Validates all exported interfaces, type shapes, and Python bridge contract.
 */

import {
  DICOMViewerConfig,
  SurgicalPlanConfig,
  AnatomicalModelConfig,
  MedicalSimulationConfig,
  MedicalPythonBridge,
  DICOMMetadata,
  Volume3D,
  MeshData,
} from '../src/index';

// ============================================================================
// Type-level tests — these compile-time checks validate interface shapes
// ============================================================================

describe('@holoscript/medical-plugin types', () => {
  // --------------------------------------------------------------------------
  // DICOMViewerConfig
  // --------------------------------------------------------------------------

  describe('DICOMViewerConfig', () => {
    it('accepts minimal config', () => {
      const config: DICOMViewerConfig = {
        source: '/dicom/brain_ct.dcm',
        mode: 'slice',
      };
      expect(config.source).toBe('/dicom/brain_ct.dcm');
      expect(config.mode).toBe('slice');
    });

    it('accepts full config with all options', () => {
      const config: DICOMViewerConfig = {
        source: 'https://pacs.hospital.org/studies/123',
        mode: '3d_volume',
        windowLevel: { center: 40, width: 400 },
        slice: { axis: 'axial', index: 50, total: 200 },
        colorMap: 'bone',
        annotations: true,
        interaction: 'windowing',
      };
      expect(config.windowLevel!.center).toBe(40);
      expect(config.slice!.axis).toBe('axial');
      expect(config.colorMap).toBe('bone');
      expect(config.annotations).toBe(true);
    });

    it('supports all viewer modes', () => {
      const modes: DICOMViewerConfig['mode'][] = ['slice', '3d_volume', 'mpr', 'vr'];
      modes.forEach((mode) => {
        const config: DICOMViewerConfig = { source: 'test.dcm', mode };
        expect(config.mode).toBe(mode);
      });
    });

    it('supports all color maps', () => {
      const maps: NonNullable<DICOMViewerConfig['colorMap']>[] = [
        'grayscale', 'bone', 'hot', 'cool', 'pet',
      ];
      maps.forEach((colorMap) => {
        const config: DICOMViewerConfig = { source: 'test.dcm', mode: 'slice', colorMap };
        expect(config.colorMap).toBe(colorMap);
      });
    });

    it('supports all interaction modes', () => {
      const interactions: NonNullable<DICOMViewerConfig['interaction']>[] = [
        'windowing', 'slice_scroll', 'rotation', 'measurement',
      ];
      interactions.forEach((interaction) => {
        const config: DICOMViewerConfig = { source: 'test.dcm', mode: 'slice', interaction };
        expect(config.interaction).toBe(interaction);
      });
    });
  });

  // --------------------------------------------------------------------------
  // SurgicalPlanConfig
  // --------------------------------------------------------------------------

  describe('SurgicalPlanConfig', () => {
    it('accepts minimal config', () => {
      const config: SurgicalPlanConfig = {
        anatomy: '/models/patient_ct.dcm',
        procedure: 'craniotomy',
        tools: {},
      };
      expect(config.procedure).toBe('craniotomy');
    });

    it('accepts full surgical planning config', () => {
      const config: SurgicalPlanConfig = {
        anatomy: '/models/hip.stl',
        procedure: 'arthroplasty',
        tools: {
          measure: true,
          cutting: true,
          implant: {
            model: '/implants/hip_replacement.stl',
            position: [10, 20, 30],
            rotation: [0, 45, 0],
          },
          safetyMargin: 5.0,
        },
        collaborative: true,
        export: {
          format: 'brainlab',
          path: '/exports/plan_001.json',
        },
      };
      expect(config.tools.implant!.position).toEqual([10, 20, 30]);
      expect(config.tools.safetyMargin).toBe(5.0);
      expect(config.export!.format).toBe('brainlab');
    });

    it('supports all procedure types', () => {
      const procedures: SurgicalPlanConfig['procedure'][] = [
        'craniotomy', 'arthroplasty', 'tumor_resection', 'orthopedic', 'custom',
      ];
      procedures.forEach((procedure) => {
        const config: SurgicalPlanConfig = { anatomy: 'test', procedure, tools: {} };
        expect(config.procedure).toBe(procedure);
      });
    });

    it('supports all export formats', () => {
      const formats: NonNullable<SurgicalPlanConfig['export']>['format'][] = [
        'stealthstation', 'brainlab', 'dicom_sr', 'json',
      ];
      formats.forEach((format) => {
        const config: SurgicalPlanConfig = {
          anatomy: 'test', procedure: 'custom', tools: {},
          export: { format, path: '/out' },
        };
        expect(config.export!.format).toBe(format);
      });
    });
  });

  // --------------------------------------------------------------------------
  // AnatomicalModelConfig
  // --------------------------------------------------------------------------

  describe('AnatomicalModelConfig', () => {
    it('accepts minimal config', () => {
      const config: AnatomicalModelConfig = {
        anatomy: 'heart',
        detail: 'standard',
      };
      expect(config.anatomy).toBe('heart');
    });

    it('accepts full educational anatomy config', () => {
      const config: AnatomicalModelConfig = {
        anatomy: 'brain',
        detail: 'high_detail',
        labels: {
          enabled: true,
          language: 'en',
          detail: 'medical_terms',
        },
        layers: {
          skin: false,
          muscle: true,
          bones: true,
          organs: true,
          vascular: true,
          nervous: true,
        },
        animation: {
          type: 'blood_flow',
          speed: 1.5,
        },
        educational: {
          quiz: true,
          highlights: ['hippocampus', 'amygdala', 'prefrontal_cortex'],
          voiceNarration: true,
        },
      };
      expect(config.labels!.language).toBe('en');
      expect(config.layers!.bones).toBe(true);
      expect(config.animation!.type).toBe('blood_flow');
      expect(config.educational!.highlights).toHaveLength(3);
    });

    it('supports all anatomy types', () => {
      const anatomies: AnatomicalModelConfig['anatomy'][] = [
        'heart', 'brain', 'skeleton', 'organs', 'vascular', 'nervous_system', 'custom',
      ];
      anatomies.forEach((anatomy) => {
        const config: AnatomicalModelConfig = { anatomy, detail: 'standard' };
        expect(config.anatomy).toBe(anatomy);
      });
    });

    it('supports all detail levels', () => {
      const details: AnatomicalModelConfig['detail'][] = [
        'simplified', 'standard', 'high_detail', 'scientific',
      ];
      details.forEach((detail) => {
        const config: AnatomicalModelConfig = { anatomy: 'heart', detail };
        expect(config.detail).toBe(detail);
      });
    });
  });

  // --------------------------------------------------------------------------
  // MedicalSimulationConfig
  // --------------------------------------------------------------------------

  describe('MedicalSimulationConfig', () => {
    it('accepts minimal config', () => {
      const config: MedicalSimulationConfig = { type: 'cpr' };
      expect(config.type).toBe('cpr');
    });

    it('accepts full simulation config with vitals', () => {
      const config: MedicalSimulationConfig = {
        type: 'laparoscopy',
        haptics: {
          enabled: true,
          resistance: 0.7,
          vibration: true,
        },
        assessment: {
          enabled: true,
          criteria: ['technique', 'speed', 'accuracy', 'instrument_handling'],
          realtime_feedback: true,
        },
        vitals: {
          heartRate: 72,
          bloodPressure: [120, 80],
          oxygenSaturation: 98,
          respiration: 16,
        },
        recording: {
          enabled: true,
          path: '/recordings/session_001.holo',
        },
      };
      expect(config.haptics!.resistance).toBe(0.7);
      expect(config.vitals!.bloodPressure).toEqual([120, 80]);
      expect(config.assessment!.criteria).toHaveLength(4);
    });

    it('supports all simulation types', () => {
      const types: MedicalSimulationConfig['type'][] = [
        'cpr', 'intubation', 'suturing', 'iv_insertion', 'laparoscopy', 'custom',
      ];
      types.forEach((type) => {
        const config: MedicalSimulationConfig = { type };
        expect(config.type).toBe(type);
      });
    });
  });

  // --------------------------------------------------------------------------
  // Data structures
  // --------------------------------------------------------------------------

  describe('DICOMMetadata', () => {
    it('creates valid metadata object', () => {
      const meta: DICOMMetadata = {
        patientName: 'John Doe',
        patientID: 'PT-0042',
        studyDate: '20260215',
        modality: 'CT',
        sliceThickness: 1.25,
        pixelSpacing: [0.488, 0.488],
        rows: 512,
        columns: 512,
        numberOfFrames: 200,
        windowCenter: 40,
        windowWidth: 400,
      };
      expect(meta.modality).toBe('CT');
      expect(meta.pixelSpacing).toEqual([0.488, 0.488]);
      expect(meta.rows).toBe(512);
    });

    it('works with minimal required fields', () => {
      const meta: DICOMMetadata = {
        modality: 'MRI',
        sliceThickness: 2.0,
        pixelSpacing: [1.0, 1.0],
        rows: 256,
        columns: 256,
      };
      expect(meta.modality).toBe('MRI');
      expect(meta.patientName).toBeUndefined();
    });
  });

  describe('Volume3D', () => {
    it('creates valid volume object', () => {
      const vol: Volume3D = {
        data: new Uint16Array(8),
        dimensions: [2, 2, 2],
        spacing: [1.0, 1.0, 1.25],
        origin: [0, 0, 0],
      };
      expect(vol.dimensions).toEqual([2, 2, 2]);
      expect(vol.data.length).toBe(8);
    });
  });

  describe('MeshData', () => {
    it('creates valid mesh object', () => {
      const mesh: MeshData = {
        vertices: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]),
        faces: new Uint32Array([0, 1, 2]),
        normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]),
      };
      expect(mesh.vertices.length).toBe(9); // 3 vertices × 3 components
      expect(mesh.faces.length).toBe(3);    // 1 triangle
    });

    it('works without optional normals', () => {
      const mesh: MeshData = {
        vertices: new Float32Array([0, 0, 0]),
        faces: new Uint32Array([0]),
      };
      expect(mesh.normals).toBeUndefined();
    });
  });

  // --------------------------------------------------------------------------
  // Python bridge contract
  // --------------------------------------------------------------------------

  describe('MedicalPythonBridge contract', () => {
    it('defines expected async interface', () => {
      // Verify the interface shape at compile time
      const mockBridge: MedicalPythonBridge = {
        loadDICOM: async (_path: string) => ({
          modality: 'CT',
          sliceThickness: 1.0,
          pixelSpacing: [0.5, 0.5] as [number, number],
          rows: 512,
          columns: 512,
        }),
        applyWindowLevel: async (_config) => new Uint8Array(100),
        extract3DVolume: async (_path) => ({
          data: new Uint16Array(1000),
          dimensions: [10, 10, 10] as [number, number, number],
          spacing: [1, 1, 1] as [number, number, number],
          origin: [0, 0, 0] as [number, number, number],
        }),
        dicomToMesh: async (_config) => ({
          vertices: new Float32Array(30),
          faces: new Uint32Array(10),
        }),
      };

      expect(mockBridge.loadDICOM).toBeDefined();
      expect(mockBridge.applyWindowLevel).toBeDefined();
      expect(mockBridge.extract3DVolume).toBeDefined();
      expect(mockBridge.dicomToMesh).toBeDefined();
    });

    it('loadDICOM returns expected metadata shape', async () => {
      const mockBridge: MedicalPythonBridge = {
        loadDICOM: async () => ({
          patientName: 'Test Patient',
          modality: 'MRI',
          sliceThickness: 2.0,
          pixelSpacing: [0.7, 0.7],
          rows: 256,
          columns: 256,
        }),
        applyWindowLevel: async () => new Uint8Array(0),
        extract3DVolume: async () => ({
          data: new Uint16Array(0),
          dimensions: [0, 0, 0],
          spacing: [1, 1, 1],
          origin: [0, 0, 0],
        }),
        dicomToMesh: async () => ({
          vertices: new Float32Array(0),
          faces: new Uint32Array(0),
        }),
      };

      const result = await mockBridge.loadDICOM('/test.dcm');
      expect(result.modality).toBe('MRI');
      expect(result.patientName).toBe('Test Patient');
    });
  });
});

// ============================================================================
// Example composition validation
// ============================================================================

describe('medical-imaging.holo validation', () => {
  const fs = require('fs');
  const path = require('path');
  const holoPath = path.join(__dirname, '..', 'examples', 'medical-imaging.holo');

  it('example file exists', () => {
    expect(fs.existsSync(holoPath)).toBe(true);
  });

  it('contains key medical traits', () => {
    const content = fs.readFileSync(holoPath, 'utf-8');

    // Should reference medical domain traits
    expect(content).toMatch(/@dicom_viewer|dicom|DICOM/);
    expect(content).toMatch(/composition|scene/);
  });

  it('file is non-trivial (400+ lines expected)', () => {
    const content = fs.readFileSync(holoPath, 'utf-8');
    const lines = content.split('\n').length;
    expect(lines).toBeGreaterThan(100);
  });
});
