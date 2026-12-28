package com.pghostelcrm.controller;
import com.pghostelcrm.model.Tenant;
import com.pghostelcrm.service.TenantService;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/tenants") @CrossOrigin(origins="*")
public class TenantController {
    private final TenantService service;
    public TenantController(TenantService service){this.service=service;}
    @GetMapping public List<Tenant> all(){return service.all();}
    @PostMapping public Tenant add(@RequestBody Tenant tenant){return service.add(tenant);}
    @PutMapping("/bulk") public List<Tenant> bulk(@RequestBody List<Tenant> list){return service.replaceAll(list);}
    @GetMapping("/dues") public List<Tenant> dues(){return service.dues();}
    @PutMapping("/{id}/pay") public Tenant pay(@PathVariable Long id){return service.markPaid(id);}
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id){service.delete(id);}
}
