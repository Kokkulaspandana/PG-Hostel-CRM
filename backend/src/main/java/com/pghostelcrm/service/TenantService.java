package com.pghostelcrm.service;
import com.pghostelcrm.model.Tenant;
import com.pghostelcrm.repository.TenantRepository;
import org.springframework.stereotype.Service;
import java.util.List;
@Service
public class TenantService {
    private final TenantRepository repository;
    public TenantService(TenantRepository repository){this.repository=repository;}
    public List<Tenant> all(){return repository.findAll();}
    public Tenant add(Tenant tenant){return repository.save(tenant);}
    public List<Tenant> dues(){return repository.findByRentPaidFalse();}
    public Tenant markPaid(Long id){
        Tenant tenant=repository.findById(id).orElseThrow();
        tenant.setRentPaid(true);
        return repository.save(tenant);
    }
}
