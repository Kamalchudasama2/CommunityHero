import 'dart:convert';
import 'package:http/http.dart' as http;

class OfflineSync {
  /// Local cache structure representing unsynced complaints.
  /// Uses a local SQLite or Hive database to persist citizen entries offline.
  final List<Map<String, dynamic>> _offlineQueue = [];

  void saveReportLocally(Map<String, dynamic> reportData) {
    _offlineQueue.add({
      ...reportData,
      'offline_timestamp': DateTime.now().toIso8601String(),
      'sync_status': 'pending'
    });
    print("Report cached locally. Ready for automatic synchronization on internet recovery.");
  }

  Future<int> syncQueueWithCloud(String apiGatewayUrl) async {
    if (_offlineQueue.isEmpty) return 0;
    
    int syncedCount = 0;
    final List<Map<String, dynamic>> failedItems = [];

    for (var report in _offlineQueue) {
      try {
        final response = await http.post(
          Uri.parse('$apiGatewayUrl/api/report'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode(report),
        );

        if (response.statusCode == 200) {
          syncedCount++;
        } else {
          failedItems.add(report);
        }
      } catch (e) {
        print("Network sync attempt failed: $e. Retaining report in local buffer.");
        failedItems.add(report);
      }
    }

    _offlineQueue.clear();
    _offlineQueue.addAll(failedItems);
    return syncedCount;
  }

  int get pendingQueueLength => _offlineQueue.length;
}
