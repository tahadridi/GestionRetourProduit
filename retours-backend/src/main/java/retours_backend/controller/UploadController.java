package retours_backend.controller;

import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import retours_backend.service.FileStorageService;
import retours_backend.service.CloudinaryService;
import java.util.Map;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Path;

@RestController
@RequestMapping("/api/uploads")
public class UploadController {

    private final FileStorageService storageService;
    private final CloudinaryService cloudinaryService;

    public UploadController(FileStorageService storageService, CloudinaryService cloudinaryService) {
        this.storageService = storageService;
        this.cloudinaryService = cloudinaryService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (cloudinaryService != null && cloudinaryService.isConfigured()) {
            Map result = cloudinaryService.upload(file, "returns");
            String url = (String) result.get("secure_url");
            String publicId = (String) result.get("public_id");
            return ResponseEntity.ok().body(java.util.Map.of(
                    "filename", publicId,
                    "url", url,
                    "provider", "cloudinary"
            ));
        }

        String filename = storageService.storeFile(file);
        String url = "/api/uploads/files/" + filename;
        return ResponseEntity.ok().body(java.util.Map.of("filename", filename, "url", url, "provider", "local"));
    }

    @GetMapping("/files/{filename:.+}")
    public ResponseEntity<Resource> serveFile(@PathVariable String filename) throws MalformedURLException {
        Path file = storageService.load(filename);
        Resource resource = new UrlResource(file.toUri());
        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resource.getFilename() + "\"")
                .body(resource);
    }
}
