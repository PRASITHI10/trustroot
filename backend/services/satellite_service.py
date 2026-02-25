# import ee
# import datetime
# import os
# import json

# class SatelliteService:
#     def __init__(self, key_path=None):
#         """
#         Initialize Google Earth Engine.
#         If using a Service Account Key, provide path via EE_KEY_PATH env or key_path arg.
#         Otherwise, assumes local authentication via 'earthengine authenticate'.
#         """
#         try:
#             # Check if key path is provided or available in environment
#             service_account = os.environ.get('EE_SERVICE_ACCOUNT')
#             key_file = key_path or os.environ.get('EE_KEY_PATH')
            
#             if service_account and key_file:
#                 credentials = ee.ServiceAccountCredentials(service_account, key_file)
#                 ee.Initialize(credentials)
#             else:
#                 # Use default credentials (requires 'earthengine authenticate' run beforehand)
#                 ee.Initialize(project='trustroot-project') # You might need to change project id
#         except Exception as e:
#             print(f"Error initializing Earth Engine: {e}")
#             # Ensure not to break app start if GEE fails (mock mode or handled later)

#     # def get_ndvi_data(self, lat, lon, date_from=None, date_to=None):
#     #     """
#     #     Fetches Sentinel-2 imagery for a location and calculates NDVI.
#     #     Returns the mean NDVI for the region of interest (ROI).
#     #     """
#     #     try:
#     #         # Define Region of Interest (ROI) - 100m buffer around point
#     #         point = ee.Geometry.Point([lon, lat])
#     #         roi = point.buffer(100) 

#     #         # Date range: Default to last 30 days if not specified
#     #         if not date_to:
#     #             date_to = datetime.datetime.now().strftime('%Y-%m-%d')
#     #         if not date_from:
#     #             date_from = (datetime.datetime.now() - datetime.timedelta(days=30)).strftime('%Y-%m-%d')

#     #         # Load Sentinel-2 collection (Surface Reflectance)
#     #         # Filter by date, bounds, and cloud cover
#     #         dataset = ee.ImageCollection('COPERNICUS/S2_SR') \
#     #             .filterDate(date_from, date_to) \
#     #             .filterBounds(roi) \
#     #             .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20)) \
#     #             .sort('system:time_start', False) # Newest first

#     #         # Get the most recent image
#     #         image = dataset.first()
#     #         if not image:
#     #             return {"error": "No satellite data found for this period/location"}

#     #         # Calculate NDVI: (NIR - Red) / (NIR + Red)
#     #         # Sentinel-2: NIR = Band 8, Red = Band 4
#     #         ndvi = image.normalizedDifference(['B8', 'B4']).rename('NDVI')

#     #         # Calculate mean NDVI statistics for the region
#     #         stats = ndvi.reduceRegion(
#     #             reducer=ee.Reducer.mean(),
#     #             geometry=roi,
#     #             scale=10,
#     #             maxPixels=1e9
#     #         )
            
#     #         ndvi_value = stats.get('NDVI').getInfo()
            
#     #         # Get metadata
#     #         timestamp = image.get('system:time_start').getInfo() # ms since epoch
#     #         date_captured = datetime.datetime.fromtimestamp(timestamp / 1000.0).isoformat()
#     #         image_id = image.get('system:index').getInfo()

#     #         return {
#     #             "ndvi": float(f"{ndvi_value:.3f}") if ndvi_value else 0.0,
#     #             "date": date_captured,
#     #             "satellite": "Sentinel-2",
#     #             "image_id": image_id,
#     #             "status": self._evaluate_health(ndvi_value)
#     #         }
        
#     #     except Exception as e:
#     #         print(f"GEE Error: {e}")
#     #         return {"error": str(e)}
  
#     def _evaluate_health(self, ndvi):
#         """
#         Classifies health based on NDVI score.
#         > 0.75: Healthy
#         0.50 - 0.75: Moderate
#         < 0.50: At Risk
#         """
#         if ndvi is None: return "Unknown"
#         if ndvi > 0.75: return "HEALTHY"
#         if ndvi >= 0.50: return "MODERATE"
#         return "AT RISK"

# # Singleton instance
# satellite_service = SatelliteService()
import ee
import datetime
import os

class SatelliteService:
    def __init__(self, key_path=None):
        try:
            service_account = os.environ.get('EE_SERVICE_ACCOUNT')
            key_file = key_path or os.environ.get('EE_KEY_PATH')

            if service_account and key_file:
                credentials = ee.ServiceAccountCredentials(service_account, key_file)
                ee.Initialize(credentials)
            else:
                ee.Initialize(project='trustroot-project')
        except Exception as e:
            print(f"Error initializing Earth Engine: {e}")

    def get_ndvi_data(self, lat, lon, date_from=None, date_to=None):
        try:
            point = ee.Geometry.Point([lon, lat])
            roi = point.buffer(100)

            if not date_to:
                date_to = datetime.datetime.now().strftime('%Y-%m-%d')
            if not date_from:
                date_from = (datetime.datetime.now() - datetime.timedelta(days=90)).strftime('%Y-%m-%d')

            dataset = (
                ee.ImageCollection('COPERNICUS/S2_SR')
                .filterDate(date_from, date_to)
                .filterBounds(roi)
                .sort('CLOUDY_PIXEL_PERCENTAGE')
            )

            count = dataset.size().getInfo()
            if count == 0:
                return {"error": "No satellite images found"}

            image = dataset.first()

            ndvi = image.normalizedDifference(['B8', 'B4']).rename('NDVI')

            stats = ndvi.reduceRegion(
                reducer=ee.Reducer.mean(),
                geometry=roi,
                scale=10,
                maxPixels=1e9
            )

            ndvi_value = stats.get('NDVI').getInfo()

            if ndvi_value is None:
                return {"error": "NDVI calculation failed"}

            timestamp = image.get('system:time_start').getInfo()
            date_captured = datetime.datetime.fromtimestamp(timestamp / 1000.0).isoformat()
            image_id = image.get('system:index').getInfo()

            return {
                "ndvi": round(ndvi_value, 3),
                "date": date_captured,
                "satellite": "Sentinel-2",
                "image_id": image_id,
                "status": self._evaluate_health(ndvi_value)
            }

        except Exception as e:
            print(f"GEE Error: {e}")
            return {"error": str(e)}

    def _evaluate_health(self, ndvi):
        if ndvi is None:
            return "UNKNOWN"
        if ndvi > 0.75:
            return "HEALTHY"
        if ndvi >= 0.50:
            return "MODERATE"
        return "AT RISK"

satellite_service = SatelliteService()