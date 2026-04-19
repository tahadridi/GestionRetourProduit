package retours_backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import retours_backend.enumeration.ReturnStatus;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "product_return")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductReturn {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String numeroRetour;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product produit;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", nullable = false)
    private User client;

    @Column(columnDefinition = "TEXT")
    private String raison;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReturnStatus etatTraitement = ReturnStatus.INITIE;

    private String imageRetourUrl;

    @Column(nullable = false, updatable = false)
    private LocalDateTime dateCreation = LocalDateTime.now();

    @Column(nullable = false)
    private LocalDateTime dateDernierTraitement = LocalDateTime.now();

    @OneToMany(mappedBy = "retour", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private List<NonConformity> nonConformities;

    @OneToMany(mappedBy = "retour", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private List<ReturnHistory> returnHistories;

    @OneToMany(mappedBy = "retour", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private List<Notification> notifications;
}
