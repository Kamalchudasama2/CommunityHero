class TranslationService {
  /// Localized dictionaries for in-app widgets.
  /// Facilitates instant switching between regional languages across India.
  final Map<String, Map<String, String>> _localizedValues = {
    'en': {
      'title': 'Community Hero',
      'tagline': 'See it. Verify it. Fix it. Prevent it.',
      'reportBtn': 'File Neural Complaint'
    },
    'hi': {
      'title': 'कम्युनिटी हीरो',
      'tagline': 'देखें। सत्यापित करें। सुधारें। रोकें।',
      'reportBtn': 'शिकायत दर्ज करें'
    },
    'kn': {
      'title': 'ಕರ್ಮ ಕಮ್ಯೂನಿಟಿ ಹೀರೋ',
      'tagline': 'ನೋಡಿ. ಪರಿಶೀಲಿಸಿ. ಪರಿಹರಿಸಿ. ತಡೆಯಿರಿ.',
      'reportBtn': 'ಹೊಸ ದೂರು ದಾಖಲಿಸಿ'
    }
  };

  String translate(String key, String languageCode) {
    final dict = _localizedValues[languageCode] ?? _localizedValues['en']!;
    return dict[key] ?? key;
  }
}
