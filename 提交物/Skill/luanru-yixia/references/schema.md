# 输入输出结构

## 输入

```json
{
  "video_id": "seed_stable_001",
  "analysis_mode": "video",
  "duration_ms": 7200,
  "width": 1080,
  "height": 1920,
  "fps": 30,
  "frames_or_url": "https://example.invalid/video.mp4",
  "audio_available": true,
  "user_intent": "给我找几处陌生人能乱入的位置"
}
```

`analysis_mode` 可为 `video`、`frame_sequence` 或 `demo_cached`。缓存结果必须诚实标注，不能伪装实时推理。

## 输出

```json
{
  "status": "OK",
  "analysis_mode": "video",
  "openings": [
    {
      "port_id": "port_body_01",
      "start_ms": 2000,
      "key_ms": 2400,
      "end_ms": 2800,
      "signal_type": "body_cut_by_edge",
      "edge": "bottom",
      "anchor_xy": [0.51, 0.78],
      "motion_vector": [0.0, 0.18],
      "subject": "speaker_waist",
      "source_action": "say_stable_then_pause",
      "compatible_grammars": ["body_extension", "false_causality"],
      "evidence": ["腰部被底边裁断", "台词结束后停顿 420ms"],
      "confidence": 0.93
    }
  ],
  "candidates": [
    {
      "candidate_id": "candidate_catch",
      "port_id": "port_body_01",
      "relation": "catch",
      "primary_grammar": "body_extension",
      "title": "借她一双端坐的腿",
      "action_contract": {
        "entry_edge": "top",
        "key_ms": 2400,
        "anchor_xy": [0.51, 0.02],
        "action": "腿保持端坐",
        "exit": "hold"
      }
    }
  ],
  "selected_candidate_id": "candidate_twist",
  "capture_prompt": "她说稳住，你就从腰线下开始蹬。",
  "capture_guide": {
    "entry_edge": "top",
    "key_ms": 2400,
    "anchor_xy": [0.51, 0.02],
    "ghost_path": [[0.51, 0.0], [0.51, 0.02]],
    "haptic_ms": 2400,
    "maximum_take_ms": 10000
  },
  "edit_recipe": {
    "layout": "horizontal_split",
    "source_trim_ms": [1200, 5200],
    "response_trim_ms": [600, 4600],
    "response_offset_ms": 2200,
    "mirror_response": false,
    "response_speed": 1.0,
    "source_volume": 1.0,
    "response_volume": 0.72,
    "seam_visible": true,
    "background_fusion": false,
    "attribution": ["seed_stable_001", "capture_user_001"]
  },
  "evaluation": {
    "label": "CONNECTED",
    "score": 90,
    "required_checks_passed": true,
    "redline_triggered": false,
    "failed_checks": [],
    "evidence": {
      "expected_key_ms": 2400,
      "actual_key_ms": 2470,
      "anchor_distance": 0.04
    }
  },
  "new_opening": {
    "start_ms": 4300,
    "key_ms": 4550,
    "end_ms": 4900,
    "edge": "right",
    "anchor_xy": [0.96, 0.72],
    "action": "duck_foot_kicks_out"
  }
}
```

## `NO_VALID_JOIN`

没有真实接点时：

```json
{
  "status": "NO_VALID_JOIN",
  "analysis_mode": "video",
  "openings": [],
  "candidates": [],
  "selected_candidate_id": null,
  "capture_prompt": "",
  "capture_guide": {},
  "edit_recipe": {},
  "evaluation": {
    "label": "MISJOINED",
    "score": 0,
    "required_checks_passed": false,
    "redline_triggered": false,
    "failed_checks": ["NO_REAL_OPENING"],
    "evidence": {}
  },
  "new_opening": null
}
```
