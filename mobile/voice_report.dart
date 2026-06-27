import 'dart:convert';
import 'dart:typed_data';

class VoiceReport {
  /// Records regional vocal dictation (e.g. Hindi, Kannada) and converts
  /// the wave signal into raw base64 arrays for multimodal Gemini API injection.
  final Uint8List? _audioBytes = null;

  Map<String, dynamic> compileVoiceReportPayload({
    required double lat,
    required double lng,
    required String localAddress,
    required String voiceBase64Data
  }) {
    return {
      'title': 'Vocal Alert from Citizen',
      'description': 'Audio transcript translation pending modal processing.',
      'coordinates': {
        'lat': lat,
        'lng': lng,
        'address': localAddress
      },
      'voiceBase64': voiceBase64Data,
      'createdAt': DateTime.now().toIso8601String()
    };
  }
}
