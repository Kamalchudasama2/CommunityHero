// =======================================================================
// MODULE 1: FLUTTER CITIZEN MOBILITY MOCK
// File: /mobile/app_mock.dart
// =======================================================================

import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:geolocator/geolocator.dart';

void main() => runApp(const CommunityHeroApp());

class CommunityHeroApp extends StatelessWidget {
  const CommunityHeroApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Community Hero',
      theme: ThemeData(
        primarySwatch: Colors.blue,
        fontFamily: 'Inter',
      ),
      home: const CitizenHomeScreen(),
    );
  }
}

class CitizenHomeScreen extends StatefulWidget {
  const CitizenHomeScreen({Key? key}) : super(key: key);

  @override
  State<CitizenHomeScreen> createState() => _CitizenHomeScreenState();
}

class _CitizenHomeScreenState extends State<CitizenHomeScreen> {
  XFile? _selectedImage;
  Position? _currentPosition;
  bool _isUploading = false;
  final TextEditingController _descController = TextEditingController();

  Future<void> _captureInfrastructureIssue() async {
    final ImagePicker _picker = ImagePicker();
    final XFile? image = await _picker.pickImage(source: ImageSource.camera);
    
    if (image != null) {
      setState(() {
        _selectedImage = image;
      });
      _resolveCurrentGeotags();
    }
  }

  Future<void> _resolveCurrentGeotags() async {
    bool serviceEnabled;
    LocationPermission permission;

    serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) return;

    permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
      if (permission == LocationPermission.denied) return;
    }

    Position position = await Geolocator.getCurrentPosition(
      desiredAccuracy: LocationAccuracy.high
    );

    setState(() {
      _currentPosition = position;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Community Hero'),
        backgroundColor: const Color(0xFF0D47A1),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const HeaderWidget(),
            const SizedBox(height: 20),
            ElevatedButton.icon(
              onPressed: _captureInfrastructureIssue,
              icon: const Icon(Icons.camera_alt),
              label: const Text('Capture Urban Defect Image', style: TextStyle(fontSize: 16)),
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
                backgroundColor: const Color(0xFF2E7D32),
              ),
            ),
            const SizedBox(height: 20),
            if (_selectedImage != null) ...[
              const Text('Photo Loaded Successfully', style: TextStyle(fontWeight: FontWeight.bold)),
              const SizedBox(height: 10),
              Text('Lat: ${_currentPosition?.latitude ?? "Resolving GPS..."}, Lng: ${_currentPosition?.longitude ?? "Resolving..."}'),
            ],
            const SizedBox(height: 20),
            TextField(
              controller: _descController,
              maxLines: 4,
              decoration: const InputDecoration(
                border: OutlineInputBorder(),
                hintText: 'Describe coordinates anomaly (e.g. Broken water mains leaking across sidewalk...)',
              ),
            ),
            const SizedBox(height: 20),
            ElevatedButton(
              onPressed: () {
                setState(() => _isUploading = true);
                // Simulate REST post to FastAPI endpoint /report
              },
              child: _isUploading 
                ? const CircularProgressIndicator(color: Colors.white) 
                : const Text('Dispatch Local AI Analysis', style: TextStyle(color: Colors.white)),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF0D47A1),
                padding: const EdgeInsets.symmetric(vertical: 16),
              ),
            )
          ],
        ),
      ),
    );
  }
}

class HeaderWidget extends StatelessWidget {
  const HeaderWidget({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Card(
      color: Colors.blue.shade50,
      child: const Padding(
        padding: EdgeInsets.all(16.0),
        child: Column(
          children: [
            Text('See it. Verify it. Patch it.', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
            SizedBox(height: 5),
            Text('Every confirmed report earns points toward local municipal achievements.', textAlign: TextAlign.center),
          ],
        ),
      ),
    );
  }
}
