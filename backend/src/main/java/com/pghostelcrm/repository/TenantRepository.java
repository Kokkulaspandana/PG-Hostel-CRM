package com.pghostelcrm.repository;
import com.pghostelcrm.model.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface TenantRepository extends JpaRepository<Tenant,Long> {
    List<Tenant> findByRentPaidFalse();
    List<Tenant> findByRoom(String room);
}
