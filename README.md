# @holoscript/medical-plugin

DICOM medical imaging and surgical simulation for HoloScript — part of the [HoloScript ecosystem](https://holoscript.net).

[![npm version](https://badge.fury.io/js/%40holoscript%2Fmedical-plugin.svg)](https://www.npmjs.com/package/@holoscript/medical-plugin)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

Load CT/MRI/PET DICOM data, run surgical planning workflows, build interactive anatomy models, and run procedural training simulations — all inside HoloScript scenes.

## Installation

```bash
npm install @holoscript/medical-plugin
pip install pydicom numpy scikit-image
```

## Traits

| Trait | Description |
|-------|-------------|
| `@dicom_viewer` | CT/MRI/PET visualization with slice navigation and 3D volume rendering |
| `@surgical_plan` | Pre-operative planning, implant positioning, and resection cutting planes |
| `@anatomical_model` | Interactive 3D anatomy with layer visibility and animated systems |
| `@medical_simulation` | Procedural training (CPR, intubation, suturing) with haptic feedback |

## Quick Start

```holoscript
scene "Radiology Workstation" {
  background: "#1a1a2e";
  lighting: "medical_bright";
}

object "Brain CT" @dicom_viewer @grabbable {
  source: "dicom://path/to/ct_series";
  mode: "3d_volume";
  windowLevel: { center: 40, width: 80 };
  colorMap: "bone";
  position: [0, 1.5, -2];
}
```

## Supported Formats

DICOM (.dcm), NIfTI (.nii), NRRD. Modalities: CT, MRI, PET, X-Ray, Ultrasound.

## Requirements

- Node.js ≥18.0.0
- Python ≥3.8
- HoloScript ^3.1.0

## Status

Experimental. Core DICOM visualization and surgical planning traits are implemented. Not a medical device; not for clinical use.

## License

MIT © HoloScript Contributors