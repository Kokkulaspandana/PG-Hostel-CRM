package com.pghostelcrm.repository;
import com.pghostelcrm.model.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;
public interface TenantRepository extends JpaRepository<Tenant,Long> {}
